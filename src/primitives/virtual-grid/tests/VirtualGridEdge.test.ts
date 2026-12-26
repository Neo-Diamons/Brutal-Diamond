import { page } from 'vitest/browser';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createRawSnippet } from 'svelte';
import { photos, scrollers, mount, mountView, cells, columnsUsed } from './helpers';

afterEach(() => {
	scrollers.splice(0).forEach((scroller) => scroller.remove());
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
