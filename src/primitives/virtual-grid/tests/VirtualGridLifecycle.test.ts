import { page } from 'vitest/browser';
import { afterEach, describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import VirtualGrid from '#lib/primitives/virtual-grid/VirtualGrid.svelte';
import { photos, item, heightOf, scrollers, mount, cells, columnsUsed } from './helpers';

afterEach(() => {
	scrollers.splice(0).forEach((scroller) => scroller.remove());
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
