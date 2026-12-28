import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';
import { chromium, type Browser } from 'playwright';

import { ROOT } from './public-api.ts';

/** Screenshot of the gallery in one theme, as base64 PNG data. */
type Shot = { theme: string; data: string };

/** Folder of the built Storybook. */
const STATIC_DIR = join(ROOT, 'storybook-static');

/** Path of the generated cover. */
const OUTPUT = join(ROOT, 'assets/cover.png');

/** Storybook id of the gallery story. */
const STORY_ID = 'gallery--gallery';

/** Gallery components shown in each theme's column, named as in their showcase headers. */
const SHOWN: Record<string, string[]> = {
	base: ['Accordion', 'Badge', 'List', 'Notice', 'Form/Checkbox', 'Form/Radio'],
	'neo-brutalism': ['Button', 'Card', 'Tabs', 'Toast', 'Form/Input', 'Confirmation'],
	outline: ['Form/Combobox', 'Form/Textarea', 'Form/Select', 'Separator', 'Tooltip', 'Form/Switch'],
	modern: ['Avatar', 'Form/InputNumber', 'Form/Slider', 'Kbd', 'Pagination', 'Progress']
};

/** Showcases too tall for their cell, of which the cover keeps only the first item. */
const FIRST_ITEM_ONLY = ['Card'];

/** Themes shown in the cover, from left to right. */
const THEMES = Object.keys(SHOWN);

/** Number of components side by side in a theme's column. */
const CARD_COLUMNS = 2;

/** Width of a theme's column, in CSS pixels. */
const COLUMN_WIDTH = 530;

/** Height of the bar that names the theme, in CSS pixels. */
const HEADER_HEIGHT = 56;

/** Thickness of the lines between columns and under the headers, in CSS pixels. */
const SEPARATOR = 6;

/** Size of the cover, in CSS pixels. */
const COVER = {
	width: COLUMN_WIDTH * THEMES.length + SEPARATOR * (THEMES.length - 1),
	height: 900
};

/** Size of the gallery screenshot of one column, in CSS pixels. */
const COLUMN = { width: COLUMN_WIDTH, height: COVER.height - HEADER_HEIGHT - SEPARATOR };

/** Device pixel ratio, so the cover stays sharp on high density screens. */
const SCALE = 2;

/** Page zoom of the gallery, to fit more components in a column. */
const ZOOM = 0.6;

/** Gap and outer padding of the gallery grid, in pixels. */
const GAP = 24;

/** Pins the gallery grid, as themes change borders and padding. */
const PIN_LAYOUT = `
	.grid:has(> .showcase) {
		grid-template-columns: repeat(${CARD_COLUMNS}, 1fr);
		grid-auto-rows: 440px;
		gap: ${GAP}px;
		padding: ${GAP}px;
		min-height: 0;
	}
	.grid > .showcase { min-height: 0; overflow: hidden; }
	.grid .showcase-header { margin-bottom: 16px; }
	.grid .cell { min-height: 0; padding: 24px; overflow: hidden; }
`;

/** Styles of the page that places the columns side by side under their headers. */
const COMPOSITION_STYLE = `
	* { margin: 0; }
	body {
		display: flex;
		gap: ${SEPARATOR}px;
		width: ${COVER.width}px;
		height: ${COVER.height}px;
		background: #000;
		overflow: hidden;
		font: 800 24px system-ui, sans-serif;
	}
	section { display: flex; flex-direction: column; gap: ${SEPARATOR}px; }
	header {
		display: grid;
		place-items: center;
		height: ${HEADER_HEIGHT}px;
		background: #ffde59;
		text-transform: uppercase;
		letter-spacing: 0.12em;
	}
	img { width: ${COLUMN.width}px; height: ${COLUMN.height}px; }
`;

/** Content types of the Storybook files the local server sends. */
const MIME_TYPES: Record<string, string> = {
	'.html': 'text/html',
	'.js': 'text/javascript',
	'.css': 'text/css',
	'.json': 'application/json',
	'.svg': 'image/svg+xml',
	'.woff2': 'font/woff2'
};

/** Serves the built Storybook on a free local port and returns that port with a way to stop it. */
async function serveStorybook(): Promise<{ port: number; stop: () => void }> {
	const server = createServer((request, response) => {
		const pathname = new URL(request.url ?? '/', 'http://localhost').pathname;
		const file = join(STATIC_DIR, normalize(decodeURIComponent(pathname)));
		const found = file.startsWith(STATIC_DIR) && existsSync(file) && statSync(file).isFile();

		if (!found) {
			response.writeHead(404).end();
			return;
		}
		response.writeHead(200, { 'content-type': MIME_TYPES[extname(file)] ?? 'text/plain' });
		createReadStream(file).pipe(response);
	});

	await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
	const address = server.address();
	return {
		port: typeof address === 'object' && address ? address.port : 0,
		stop: () => server.close()
	};
}

/** Zooms out every showcase that is taller or wider than its cell, so none is cut off. */
function fitShowcases(): void {
	for (const cell of document.querySelectorAll<HTMLElement>('.grid .cell')) {
		const content = cell.firstElementChild;
		if (!(content instanceof HTMLElement)) continue;

		const style = getComputedStyle(cell);
		const height =
			cell.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
		const width = cell.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
		const scale = Math.min(1, height / content.scrollHeight, width / content.scrollWidth);
		if (scale < 1) content.style.zoom = String(scale);
	}
}

/** Screenshots the gallery in one theme, keeping only the components listed for that theme. */
async function captureColumn(browser: Browser, port: number, theme: string): Promise<Shot> {
	const page = await browser.newPage({ viewport: COLUMN, deviceScaleFactor: SCALE });
	const url = `http://127.0.0.1:${port}/iframe.html?id=${STORY_ID}&viewMode=story`;

	await page.goto(`${url}&globals=theme:${theme}`);
	await page.locator('#storybook-root').waitFor();
	await page.evaluate(() => document.fonts.ready);

	await page.evaluate(
		({ shown, trimmed }) => {
			for (const showcase of document.querySelectorAll('.grid > .showcase')) {
				const header = showcase.querySelector('.showcase-header');
				const name = header?.firstElementChild?.textContent?.trim();
				if (!name || !shown.includes(name)) showcase.remove();
				else if (trimmed.includes(name)) {
					const items = showcase.querySelectorAll('.cell > :first-child > *');
					for (const item of [...items].slice(1)) item.remove();
				}
			}
		},
		{ shown: SHOWN[theme], trimmed: FIRST_ITEM_ONLY }
	);
	await page.addStyleTag({ content: PIN_LAYOUT });
	await page.evaluate((zoom) => (document.body.style.zoom = String(zoom)), ZOOM);
	await page.waitForTimeout(500);
	await page.evaluate(fitShowcases);
	await page.waitForTimeout(500);

	const image = await page.screenshot();
	await page.close();
	return { theme, data: image.toString('base64') };
}

/** Places the columns side by side under their theme names and writes the cover to `OUTPUT`. */
async function composeCover(browser: Browser, shots: Shot[]): Promise<void> {
	const columns = shots.map(
		({ theme, data }) => `
			<section>
				<header>${theme}</header>
				<img src="data:image/png;base64,${data}" />
			</section>
		`
	);

	const page = await browser.newPage({ viewport: COVER, deviceScaleFactor: SCALE });
	await page.setContent(`<style>${COMPOSITION_STYLE}</style>${columns.join('')}`);
	await page.screenshot({ path: OUTPUT });
	await page.close();
}

if (!existsSync(STATIC_DIR)) {
	console.error('storybook-static is missing, run `npm run build-storybook` first.');
	process.exit(1);
}

const storybook = await serveStorybook();
const browser = await chromium.launch();

try {
	const shots: Shot[] = [];
	for (const theme of THEMES) shots.push(await captureColumn(browser, storybook.port, theme));

	await composeCover(browser, shots);
	console.log(`Wrote ${OUTPUT}`);
} finally {
	await browser.close();
	storybook.stop();
}
