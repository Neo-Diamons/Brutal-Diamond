import { page } from 'vitest/browser';
import { afterEach, describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { createRawSnippet } from 'svelte';

import '#lib/styles/index.css';
import { readToken } from '#lib/testing/themes';
import { THEMES, setTheme } from '#lib/styles/theming/theme';
import { contrast } from '#lib/testing/contrast';
import Badge from '#lib/primitives/badge/Badge.svelte';

const children = createRawSnippet(() => ({ render: () => '<span>New</span>' }));
const badge = () => page.getByTestId('badge');

const VARIANTS = ['primary', 'secondary', 'outline', 'destructive'] as const;

afterEach(() => {
	delete document.documentElement.dataset.theme;
	delete document.documentElement.dataset.mode;
});

describe.each(THEMES)('badge text alignment in the %s theme', (theme) => {
	const renderBadge = async (props: Record<string, unknown>) => {
		await setTheme(theme);
		const text = createRawSnippet(() => ({ render: () => '<span>BADGE</span>' }));
		render(Badge, { 'data-testid': 'badge', children: text, ...props });
		await document.fonts.ready;
		await expect.element(badge()).toBeVisible();
		const el = badge().element() as HTMLElement;
		const range = document.createRange();
		range.selectNodeContents(el.querySelector('span')!);
		return { el, style: getComputedStyle(el), text: range.getBoundingClientRect() };
	};

	it.each(VARIANTS)('centres the capital letters vertically in the %s variant', async (variant) => {
		const { el, style, text } = await renderBadge({ variant });
		const [font] = readToken('--font-family').replaceAll(/["']/g, '').split(',');
		expect(style.fontFamily).toContain(font);

		const context = document.createElement('canvas').getContext('2d')!;
		context.font = style.font;
		const metrics = context.measureText('BADGE');
		const baseline =
			text.top +
			(text.height - metrics.fontBoundingBoxAscent - metrics.fontBoundingBoxDescent) / 2 +
			metrics.fontBoundingBoxAscent;

		const box = el.getBoundingClientRect();
		const above =
			baseline - metrics.actualBoundingBoxAscent - box.top - parseFloat(style.borderTopWidth);
		const below = box.bottom - parseFloat(style.borderBottomWidth) - baseline;

		expect(Math.abs(above - below)).toBeLessThanOrEqual(1);
	});

	it('centres the text horizontally', async () => {
		const { el, text } = await renderBadge({ style: 'width: 200px' });
		const box = el.getBoundingClientRect();

		expect(Math.abs(text.left - box.left - (box.right - text.right))).toBeLessThanOrEqual(1);
	});
});

describe.each(THEMES)('badge legibility in the %s theme', (theme) => {
	const styleOf = async (props: Record<string, unknown>) => {
		await setTheme(theme);
		render(Badge, { 'data-testid': 'badge', children, ...props });
		await expect.element(badge()).toBeVisible();
		return getComputedStyle(badge().element());
	};

	it.each(VARIANTS)(
		'is at least 12px with readable contrast in the %s variant',
		async (variant) => {
			const style = await styleOf({ variant });

			expect(parseFloat(style.fontSize)).toBeGreaterThanOrEqual(12);
			expect(contrast(style.color, style.backgroundColor)).toBeGreaterThanOrEqual(4.5);
		}
	);

	it.each(['#22c55e', '#1e3a8a', '#ffffff', '#000000', '#facc15'])(
		'keeps the text readable on the custom fill %s',
		async (fill) => {
			const style = await styleOf({ fill });

			expect(contrast(style.color, style.backgroundColor)).toBeGreaterThanOrEqual(4.5);
		}
	);
});
