import { page } from 'vitest/browser';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { createRawSnippet } from 'svelte';

import VirtualGrid from '#lib/primitives/virtual-grid/VirtualGrid.svelte';

const ratios = [1, 0.75, 1.5, 0.5, 2];
const photos = Array.from({ length: 600 }, (_, id) => ({ id, ratio: ratios[id % ratios.length] }));

const item = createRawSnippet<[(typeof photos)[number], number]>((photo) => ({
	render: () => `<div style="block-size: 100%">Photo ${photo().id}</div>`
}));

const heightOf = (photo: (typeof photos)[number], width: number) => width / photo.ratio;

const scrollers: HTMLElement[] = [];

afterEach(() => {
	scrollers.splice(0).forEach((scroller) => scroller.remove());
});

async function mount(props: Record<string, unknown> = {}) {
	return (await mountView(props)).scroller;
}

async function mountView(props: Record<string, unknown> = {}) {
	const scroller = document.createElement('div');
	scroller.style.cssText =
		'inline-size: 600px; block-size: 400px; overflow-y: auto; --virtual-grid-gap: 0px';
	document.body.append(scroller);
	scrollers.push(scroller);

	const view = await render(VirtualGrid<(typeof photos)[number]>, {
		target: scroller,
		props: { items: photos, item, size: heightOf, ...props }
	});
	return { scroller, view };
}

const cells = () => page.getByRole('listitem').elements() as HTMLElement[];
const columnsUsed = () => new Set(cells().map((cell) => cell.style.insetInlineStart));

describe('VirtualGrid', () => {
	it('mounts only the cards near the viewport', async () => {
		await mount();

		await expect.poll(() => cells().length).toBeGreaterThan(0);
		expect(cells().length).toBeLessThan(60);
	});

	it('spreads the cards over the requested columns', async () => {
		await mount({ columns: 3 });

		await expect.poll(() => columnsUsed().size).toBe(3);
		expect(cells().every((cell) => cell.style.inlineSize === '200px')).toBe(true);
	});

	it('follows a column count computed from the width', async () => {
		await mount({ columns: (width: number) => (width > 500 ? 2 : 1) });

		await expect.poll(() => columnsUsed().size).toBe(2);
	});

	it('gives each card the height computed for it', async () => {
		await mount({ columns: 3 });
		await expect.poll(() => cells().length).toBeGreaterThan(0);

		const first = cells().find((cell) => cell.textContent === 'Photo 0');
		const narrow = cells().find((cell) => cell.textContent === 'Photo 3');
		expect(first?.style.blockSize).toBe('200px');
		expect(narrow?.style.blockSize).toBe('400px');
	});

	it('swaps the mounted cards while scrolling and reaches the end', async () => {
		const scroller = await mount();
		await expect.poll(() => cells().length).toBeGreaterThan(0);

		scroller.scrollTo({ top: scroller.scrollHeight / 2 });
		await expect.poll(() => cells().some((cell) => cell.textContent === 'Photo 0')).toBe(false);
		expect(cells().length).toBeLessThan(60);

		scroller.scrollTo({ top: scroller.scrollHeight });
		await expect.element(page.getByText('Photo 599')).toBeInTheDocument();
	});

	it('passes each card its position among the items', async () => {
		const numbered = createRawSnippet<[(typeof photos)[number], number]>((_, index) => ({
			render: () => `<div>Position ${index()}</div>`
		}));

		await mount({ item: numbered });

		await expect.element(page.getByText('Position 0', { exact: true })).toBeInTheDocument();
	});

	it('renders nothing for an empty list', async () => {
		await mount({ items: [] });

		await expect.element(page.getByRole('list')).toBeInTheDocument();
		expect(cells()).toHaveLength(0);
	});

	it('renders its own focusable scroll region', async () => {
		await render(VirtualGrid<(typeof photos)[number]>, {
			items: photos,
			item,
			size: heightOf,
			label: 'Photos',
			viewportHeight: '15rem'
		});

		const region = page.getByRole('region', { name: 'Photos' });
		await expect.poll(() => cells().length).toBeGreaterThan(0);
		expect(region.element()).toHaveAttribute('tabindex', '0');
		expect(cells().length).toBeLessThan(60);
	});

	it('lays rows out left to right with full width headings between them', async () => {
		const entries = [
			{ id: 0, ratio: 0 },
			...photos.slice(0, 5),
			{ id: 100, ratio: 0 },
			...photos.slice(5, 8)
		];
		const scroller = await mount({
			items: entries,
			flow: 'rows',
			columns: 3,
			span: (entry: { ratio: number }) => (entry.ratio === 0 ? 'all' : 1),
			size: (entry: { ratio: number }, width: number) => (entry.ratio === 0 ? 40 : width)
		});
		await expect.poll(() => cells().length).toBe(entries.length);

		const [firstHeading, ...rest] = cells();
		expect(firstHeading.style.inlineSize).toBe(`${scroller.clientWidth}px`);
		expect(rest.slice(0, 3).map((cell) => cell.style.insetBlockStart)).toEqual([
			'40px',
			'40px',
			'40px'
		]);
		expect(rest.slice(3, 5).map((cell) => cell.style.insetInlineStart)).toEqual([
			'0px',
			`${scroller.clientWidth / 3}px`
		]);
		expect(rest[5].style.inlineSize).toBe(`${scroller.clientWidth}px`);
		expect(rest[6].style.insetInlineStart).toBe('0px');
	});
});

describe('VirtualGrid with a fixed cell size', () => {
	it('draws square cells in rows and keeps the DOM small', async () => {
		const scroller = await mount({
			size: undefined,
			cellSize: (width: number) => width,
			columns: 3
		});
		await expect.poll(() => cells().length).toBeGreaterThan(0);

		expect(cells().length).toBeLessThan(60);
		expect(cells().every((cell) => cell.style.blockSize === '200px')).toBe(true);
		expect(
			cells()
				.slice(0, 3)
				.map((cell) => cell.style.insetBlockStart)
		).toEqual(['0px', '0px', '0px']);
		expect(scroller.scrollHeight).toBe(200 * Math.ceil(photos.length / 3));
	});

	it('reaches the end of the list', async () => {
		const scroller = await mount({ size: undefined, cellSize: 100, columns: 2 });
		await expect.poll(() => cells().length).toBeGreaterThan(0);

		scroller.scrollTo({ top: scroller.scrollHeight });
		await expect.element(page.getByText('Photo 599')).toBeInTheDocument();
		expect(cells().some((cell) => cell.textContent === 'Photo 0')).toBe(false);
	});
});

describe('VirtualGrid onreachend', () => {
	it('asks for more once near the end, not on every scroll event', async () => {
		const asked = vi.fn();
		const scroller = await mount({
			items: photos.slice(0, 40),
			size: undefined,
			cellSize: 100,
			columns: 2,
			threshold: 50,
			onreachend: asked
		});
		await expect.poll(() => cells().length).toBeGreaterThan(0);
		expect(asked).not.toHaveBeenCalled();

		scroller.scrollTo({ top: scroller.scrollHeight });
		await expect.poll(() => asked.mock.calls.length).toBe(1);

		scroller.scrollTo({ top: scroller.scrollHeight - 5 });
		scroller.scrollTo({ top: scroller.scrollHeight });
		await new Promise((resolve) => setTimeout(resolve, 100));
		expect(asked).toHaveBeenCalledTimes(1);
	});

	it('is not called for an empty list', async () => {
		const asked = vi.fn();
		await mount({ items: [], onreachend: asked });

		await new Promise((resolve) => setTimeout(resolve, 100));
		expect(asked).not.toHaveBeenCalled();
	});
});

describe('VirtualGrid header', () => {
	it('is drawn before the grid', async () => {
		await mount({
			header: createRawSnippet(() => ({ render: () => '<h2>Photos</h2>' }))
		});
		await expect.poll(() => cells().length).toBeGreaterThan(0);

		const heading = page.getByRole('heading', { name: 'Photos' }).element();
		expect(
			heading.compareDocumentPosition(cells()[0]) & Node.DOCUMENT_POSITION_FOLLOWING
		).toBeTruthy();
	});
});

describe('VirtualGrid footer', () => {
	it('is drawn after the grid', async () => {
		await mount({
			footer: createRawSnippet(() => ({ render: () => '<button>More photos</button>' }))
		});

		await expect.element(page.getByRole('button', { name: 'More photos' })).toBeInTheDocument();
	});
});

describe('VirtualGrid lifecycle', () => {
	it('announces the position of each card in the full list', async () => {
		await mount();
		await expect.poll(() => cells().length).toBeGreaterThan(0);

		const first = cells()[0];
		expect(first.getAttribute('aria-setsize')).toBe(String(photos.length));
		expect(first.getAttribute('aria-posinset')).toBe('1');
	});

	it('re-flows when the width changes the column count', async () => {
		const scroller = await mount({ columns: (width: number) => (width > 500 ? 3 : 1) });
		await expect.poll(() => columnsUsed().size).toBe(3);

		scroller.style.inlineSize = '300px';

		await expect.poll(() => columnsUsed().size).toBe(1);
	});

	it('uses the gap between columns and rows', async () => {
		const scroller = await mount({ columns: 3, size: () => 100 });
		scroller.style.setProperty('--virtual-grid-gap', '10px');

		await expect
			.poll(() => Number.parseFloat(cells()[1]?.style.insetInlineStart))
			.toBeCloseTo((600 - 20) / 3 + 10, 2);
		expect(cells()[3].style.insetBlockStart).toBe('110px');
	});

	it('places a full width item below every column in masonry', async () => {
		const entries = [...photos.slice(0, 4), { id: 100, ratio: 0 }, ...photos.slice(4, 8)];
		await mount({
			items: entries,
			columns: 2,
			span: (entry: { ratio: number }) => (entry.ratio === 0 ? 'all' : 1),
			size: (entry: { ratio: number }) => (entry.ratio === 0 ? 40 : 100)
		});
		await expect.poll(() => cells().length).toBe(entries.length);

		const heading = cells()[4];
		expect(heading.style.insetInlineStart).toBe('0px');
		expect(heading.style.insetBlockStart).toBe('200px');
		expect(cells()[5].style.insetBlockStart).toBe('240px');
	});

	it('keeps a card mounted by key when the list is reordered', async () => {
		const view = await render(VirtualGrid<(typeof photos)[number]>, {
			items: photos.slice(0, 4),
			item,
			size: () => 50,
			key: (photo: { id: number }) => photo.id
		});
		await expect.poll(() => cells().length).toBe(4);
		const photo2 = cells().find((cell) => cell.textContent === 'Photo 2');

		await view.rerender({ items: photos.slice(0, 4).reverse() });

		await expect.poll(() => cells()[0].textContent).toBe('Photo 3');
		expect(cells().find((cell) => cell.textContent === 'Photo 2')).toBe(photo2);
	});

	it('shrinks to a shorter list while scrolled to the end', async () => {
		const scroller = document.createElement('div');
		scroller.style.cssText = 'inline-size: 600px; block-size: 400px; overflow-y: auto';
		document.body.append(scroller);
		scrollers.push(scroller);
		const view = await render(VirtualGrid<(typeof photos)[number]>, {
			target: scroller,
			props: { items: photos, item, size: heightOf }
		});
		await expect.poll(() => cells().length).toBeGreaterThan(0);
		scroller.scrollTo({ top: scroller.scrollHeight });
		await expect.element(page.getByText('Photo 599')).toBeInTheDocument();

		await view.rerender({ items: photos.slice(0, 3) });

		await expect.poll(() => cells().length).toBe(3);
		expect(cells()[0].textContent).toBe('Photo 0');
	});

	it('scrolls inside the element given as root', async () => {
		const root = document.createElement('div');
		root.style.cssText = 'inline-size: 600px; block-size: 400px; overflow-y: auto';
		document.body.append(root);
		scrollers.push(root);
		await render(VirtualGrid<(typeof photos)[number]>, {
			target: root,
			props: { items: photos, item, size: heightOf, root }
		});
		await expect.poll(() => cells().length).toBeGreaterThan(0);

		root.scrollTo({ top: root.scrollHeight });

		await expect.element(page.getByText('Photo 599')).toBeInTheDocument();
	});
});

describe('VirtualGrid edge cases', () => {
	it.each([0, -3, Number.NaN, 0.4, Number.POSITIVE_INFINITY])(
		'keeps one column for a column count of %s',
		async (count) => {
			await mount({ columns: () => count });

			await expect.poll(() => cells().length).toBeGreaterThan(0);
			expect(columnsUsed().size).toBe(1);
		}
	);

	it('floors a fractional column count', async () => {
		await mount({ columns: 2.9 });

		await expect.poll(() => columnsUsed().size).toBe(2);
	});

	it('draws nothing for an empty list with a fixed cell size', async () => {
		const scroller = await mount({ items: [], size: undefined, cellSize: 100 });

		await expect.element(page.getByRole('list')).toBeInTheDocument();
		expect(cells()).toHaveLength(0);
		expect(scroller.scrollHeight).toBe(scroller.clientHeight);
	});

	it('draws nothing for cells of no height and no gap', async () => {
		await mount({ size: undefined, cellSize: 0 });

		await expect.element(page.getByRole('list')).toBeInTheDocument();
		expect(cells()).toHaveLength(0);
	});

	it('ignores a negative cell size', async () => {
		await mount({ size: undefined, cellSize: -50 });

		await expect.element(page.getByRole('list')).toBeInTheDocument();
		expect(cells()).toHaveLength(0);
	});

	it('does not give a full width cell to a fixed cell size', async () => {
		await mount({
			size: undefined,
			cellSize: 100,
			columns: 3,
			span: () => 'all'
		});
		await expect.poll(() => cells().length).toBeGreaterThan(0);

		expect(columnsUsed().size).toBe(3);
	});

	it('passes attributes, class and style to the list', async () => {
		await mount({ 'aria-label': 'Photos', class: 'mine', style: 'color: red' });

		const list = page.getByRole('list', { name: 'Photos' });
		await expect.element(list).toHaveClass('mine');
		await expect.element(list).toHaveStyle({ color: 'rgb(255, 0, 0)' });
		expect(list.element().style.blockSize).not.toBe('');
	});

	it('mounts fewer cards with a smaller overscan', async () => {
		await mount({ overscan: 0 });
		await expect.poll(() => cells().length).toBeGreaterThan(0);
		const tight = cells().length;
		document.body.replaceChildren();

		await mount({ overscan: 2000 });
		await expect.poll(() => cells().length).toBeGreaterThan(tight);
	});

	it('updates the size announced for each card when items are added', async () => {
		const { view } = await mountView({ items: photos.slice(0, 50) });
		await expect.poll(() => cells().length).toBeGreaterThan(0);
		expect(cells()[0].getAttribute('aria-setsize')).toBe('50');

		await view.rerender({ items: photos.slice(0, 80) });

		await expect.poll(() => cells()[0].getAttribute('aria-setsize')).toBe('80');
	});

	it('draws again after the list was emptied', async () => {
		const { view } = await mountView();
		await expect.poll(() => cells().length).toBeGreaterThan(0);

		await view.rerender({ items: [] });
		await expect.poll(() => cells().length).toBe(0);

		await view.rerender({ items: photos });
		await expect.poll(() => cells().length).toBeGreaterThan(0);
	});

	it('draws its header and footer around an empty list', async () => {
		await mount({
			items: [],
			header: createRawSnippet(() => ({ render: () => '<h2>Photos</h2>' })),
			footer: createRawSnippet(() => ({ render: () => '<p>Nothing yet</p>' }))
		});

		await expect.element(page.getByRole('heading', { name: 'Photos' })).toBeInTheDocument();
		await expect.element(page.getByText('Nothing yet')).toBeInTheDocument();
	});

	it('calls onreachend at once when the whole grid fits the viewport', async () => {
		const asked = vi.fn();
		await mount({ items: photos.slice(0, 2), onreachend: asked });

		await expect.poll(() => asked.mock.calls.length).toBe(1);
	});

	it('calls onreachend again when a shorter list is replaced by another length', async () => {
		const asked = vi.fn();
		const { view } = await mountView({ items: photos.slice(0, 2), onreachend: asked });
		await expect.poll(() => asked.mock.calls.length).toBe(1);

		await view.rerender({ items: photos.slice(0, 3) });

		await expect.poll(() => asked.mock.calls.length).toBe(2);
	});

	it('does not call onreachend while the end is farther than the threshold', async () => {
		const asked = vi.fn();
		await mount({ size: undefined, cellSize: 100, columns: 2, threshold: 0, onreachend: asked });
		await expect.poll(() => cells().length).toBeGreaterThan(0);

		await new Promise((resolve) => setTimeout(resolve, 100));
		expect(asked).not.toHaveBeenCalled();
	});
});
