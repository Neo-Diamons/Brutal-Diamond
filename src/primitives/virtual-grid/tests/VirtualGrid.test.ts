import { page } from 'vitest/browser';
import { afterEach, describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { createRawSnippet } from 'svelte';
import VirtualGrid from '#lib/primitives/virtual-grid/VirtualGrid.svelte';
import { photos, item, heightOf, scrollers, mount, cells, columnsUsed } from './helpers';

afterEach(() => {
	scrollers.splice(0).forEach((scroller) => scroller.remove());
});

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
