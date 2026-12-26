import { page, userEvent } from 'vitest/browser';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { createRawSnippet } from 'svelte';

import VirtualList from '#lib/primitives/virtual-list/VirtualList.svelte';

const rows = Array.from({ length: 1000 }, (_, index) => `Row ${index}`);

const item = createRawSnippet<[string, number]>((row) => ({
	render: () => `<div role="listitem" style="block-size: 3rem">${row()}</div>`
}));

const scrollerStyle = 'block-size: 15rem; overflow-y: auto; --list-gap: 0px;';

async function mount(props: Record<string, unknown> = {}) {
	const view = await render(VirtualList<string>, {
		items: rows,
		item,
		estimate: '3rem',
		...props
	});
	view.container.style.cssText = scrollerStyle;
	return view.container;
}

const mountedRows = () => page.getByRole('listitem').elements().length;

describe('VirtualList', () => {
	it('mounts a slice of a long list', async () => {
		await mount();

		await expect.poll(mountedRows).toBeGreaterThan(0);
		expect(mountedRows()).toBeLessThan(60);
	});

	it('reserves the room of the whole list', async () => {
		const scroller = await mount();

		await expect.poll(mountedRows).toBeGreaterThan(0);
		const rem = Number.parseFloat(getComputedStyle(document.documentElement).fontSize);
		expect(scroller.scrollHeight).toBeGreaterThan(rows.length * 3 * rem * 0.9);
	});

	it('swaps the mounted rows as the scroller moves, keeping the DOM small', async () => {
		const scroller = await mount();
		await expect.poll(mountedRows).toBeGreaterThan(0);

		scroller.scrollTo({ top: scroller.scrollHeight / 2 });

		await expect.element(page.getByRole('listitem').first()).not.toHaveTextContent('Row 0');
		await expect
			.poll(() => scroller.querySelector('[role=listitem]')?.textContent)
			.not.toBe('Row 0');
		expect(mountedRows()).toBeLessThan(60);
	});

	it('reaches the last item', async () => {
		const scroller = await mount();
		await expect.poll(mountedRows).toBeGreaterThan(0);

		scroller.scrollTo({ top: scroller.scrollHeight });

		await expect.element(page.getByText('Row 999')).toBeInTheDocument();
	});

	it('renders every item of a short list', async () => {
		await mount({ items: rows.slice(0, 3) });

		await expect.poll(mountedRows).toBe(3);
	});

	it('renders nothing for an empty list', async () => {
		await mount({ items: [] });

		await expect.element(page.getByRole('list')).toBeInTheDocument();
		expect(mountedRows()).toBe(0);
	});

	it('passes attributes to the list', async () => {
		await mount({ 'aria-label': 'People', class: 'mine' });

		const list = page.getByRole('list', { name: 'People' });
		await expect.element(list).toHaveClass('mine');
		expect(list.element().tagName).toBe('UL');
	});

	it('keeps the numbering of an ordered list after the hidden items', async () => {
		const scroller = await mount({ ordered: true });
		await expect.poll(mountedRows).toBeGreaterThan(0);

		scroller.scrollTo({ top: scroller.scrollHeight / 2 });

		await expect.poll(() => scroller.querySelector('ol')?.getAttribute('start')).not.toBe('1');
	});

	it('spans the full height it is given', async () => {
		const scroller = await mount({ estimate: undefined, height: '48000px' });
		await expect.poll(mountedRows).toBeGreaterThan(0);

		expect(scroller.scrollHeight).toBeGreaterThanOrEqual(47990);
		expect(scroller.scrollHeight).toBeLessThan(48010);
	});

	it('renders nothing for an empty list of a given height', async () => {
		await mount({ items: [], estimate: undefined, height: '48000px' });

		await expect.element(page.getByRole('list')).toBeInTheDocument();
		expect(mountedRows()).toBe(0);
	});

	it('uses the sizes it is given for exact positions', async () => {
		const sizes = (row: string) => 20 + (Number(row.slice(4)) % 5) * 10;
		const sized = createRawSnippet<[string, number]>((row) => ({
			render: () => `<div role="listitem" style="block-size: ${sizes(row())}px">${row()}</div>`
		}));
		const scroller = await mount({ item: sized, estimate: undefined, size: sizes });
		await expect.poll(mountedRows).toBeGreaterThan(0);
		const total = rows.reduce((sum, row) => sum + sizes(row), 0);

		expect(Math.abs(scroller.scrollHeight - total)).toBeLessThan(2);
		scroller.scrollTo({ top: scroller.scrollHeight });
		await expect.element(page.getByText('Row 999')).toBeInTheDocument();
		expect(mountedRows()).toBeLessThan(60);
	});

	it('renders its own focusable scroll region', async () => {
		await render(VirtualList<string>, {
			items: rows,
			item,
			estimate: '3rem',
			label: 'Rows',
			viewportHeight: '15rem'
		});

		const region = page.getByRole('region', { name: 'Rows' });
		await expect.poll(mountedRows).toBeGreaterThan(0);
		expect(region.element()).toHaveAttribute('tabindex', '0');
		expect(mountedRows()).toBeLessThan(60);

		const scroller = region.element();
		scroller.scrollTo({ top: scroller.scrollHeight });
		await expect.element(page.getByText('Row 999')).toBeInTheDocument();
	});

	it('gives size and item the measured width and gap', async () => {
		const seen: { width: number; gap: number }[] = [];
		const scroller = await mount({
			estimate: undefined,
			size: (_: string, __: number, metrics: { width: number; gap: number }) => {
				seen.push({ ...metrics });
				return 48;
			}
		});
		await expect.poll(mountedRows).toBeGreaterThan(0);

		const last = seen[seen.length - 1];
		expect(last.width).toBe(
			scroller.clientWidth - 2 * Number.parseFloat(getComputedStyle(scroller).paddingInlineStart)
		);
		expect(last.gap).toBe(0);
	});

	it('recomputes the sizes when the width changes', async () => {
		const scroller = await mount({
			estimate: undefined,
			size: (_: string, __: number, metrics: { width: number }) => (metrics.width > 300 ? 48 : 96)
		});
		await expect.poll(() => scroller.scrollHeight).toBeGreaterThan(rows.length * 40);
		const wide = scroller.scrollHeight;

		scroller.style.inlineSize = '200px';

		await expect.poll(() => scroller.scrollHeight).toBeGreaterThan(wide * 1.5);
	});
});

describe('VirtualList lifecycle', () => {
	const first = () => page.getByRole('listitem').first().element().textContent;

	it('announces its position in the full list', async () => {
		const scroller = await mount();
		await expect.poll(mountedRows).toBeGreaterThan(0);

		const cell = page.getByRole('listitem').first().element();
		expect(cell.getAttribute('aria-setsize')).toBe(String(rows.length));
		expect(cell.getAttribute('aria-posinset')).toBe('1');

		scroller.scrollTo({ top: scroller.scrollHeight });
		await expect
			.poll(() => scroller.querySelector('[role=listitem]')?.getAttribute('aria-posinset'))
			.not.toBe('1');
		const last = Array.from(scroller.querySelectorAll('[role=listitem]')).at(-1)!;
		expect(last.getAttribute('aria-posinset')).toBe(String(rows.length));
	});

	it('shrinks to a shorter list while scrolled to the end', async () => {
		const view = await render(VirtualList<string>, { items: rows, item, estimate: '3rem' });
		view.container.style.cssText = scrollerStyle;
		const scroller = view.container;
		await expect.poll(mountedRows).toBeGreaterThan(0);
		scroller.scrollTo({ top: scroller.scrollHeight });
		await expect.element(page.getByText('Row 999')).toBeInTheDocument();

		await view.rerender({ items: rows.slice(0, 10) });

		await expect.element(page.getByText('Row 0', { exact: true })).toBeInTheDocument();
		expect(mountedRows()).toBe(10);
	});

	it('keeps an item mounted by key when the list is reordered', async () => {
		const view = await render(VirtualList<string>, {
			items: rows.slice(0, 5),
			item,
			estimate: '3rem',
			key: (row: string) => row
		});
		view.container.style.cssText = scrollerStyle;
		await expect.poll(mountedRows).toBe(5);
		const row2 = page.getByText('Row 2', { exact: true }).element();

		await view.rerender({ items: rows.slice(0, 5).reverse() });

		await expect.poll(first).toBe('Row 4');
		expect(page.getByText('Row 2', { exact: true }).element()).toBe(row2);
	});

	it('mounts more items with a larger overscan', async () => {
		await mount({ overscan: 0 });
		await expect.poll(mountedRows).toBeGreaterThan(0);
		const tight = mountedRows();
		document.body.replaceChildren();

		await mount({ overscan: 30 });
		await expect.poll(mountedRows).toBeGreaterThan(tight + 20);
	});

	it('accounts for a non-zero gap', async () => {
		const scroller = await mount({
			estimate: undefined,
			size: () => 48
		});
		scroller.style.setProperty('--list-gap', '16px');
		await expect.poll(mountedRows).toBeGreaterThan(0);

		await expect
			.poll(() => scroller.scrollHeight)
			.toBeGreaterThan(rows.length * 48 + (rows.length - 1) * 15);
	});

	it('follows the scroll of the page without a scroll region', async () => {
		const view = await render(VirtualList<string>, { items: rows, item, estimate: '3rem' });
		view.container.style.cssText = '--list-gap: 0px;';
		await expect.poll(mountedRows).toBeGreaterThan(0);

		window.scrollTo({ top: document.documentElement.scrollHeight });

		await expect.poll(() => page.getByText('Row 999').elements().length).toBe(1);
		expect(mountedRows()).toBeLessThan(80);
		window.scrollTo({ top: 0 });
	});

	it('scrolls inside the element given as root', async () => {
		const root = document.createElement('div');
		root.style.cssText = 'block-size: 15rem; overflow-y: auto';
		document.body.append(root);
		const view = await render(VirtualList<string>, {
			target: root,
			props: { items: rows, item, estimate: '3rem', root }
		});
		view.container.style.cssText = '--list-gap: 0px;';
		await expect.poll(mountedRows).toBeGreaterThan(0);

		root.scrollTo({ top: root.scrollHeight });

		await expect.element(page.getByText('Row 999')).toBeInTheDocument();
		root.remove();
	});

	it('scrolls the region with the keyboard', async () => {
		await render(VirtualList<string>, {
			items: rows,
			item,
			estimate: '3rem',
			label: 'Rows',
			viewportHeight: '15rem'
		});
		const region = page.getByRole('region', { name: 'Rows' });
		await expect.poll(mountedRows).toBeGreaterThan(0);

		(region.element() as HTMLElement).focus();
		await userEvent.keyboard('{End}');

		await expect.element(page.getByText('Row 999')).toBeInTheDocument();
	});
});

describe('VirtualList onreachend', () => {
	it('asks for more once near the end, then again after items were added', async () => {
		const asked = vi.fn();
		const view = await render(VirtualList<string>, {
			items: rows.slice(0, 60),
			item,
			estimate: '3rem',
			label: 'Rows',
			viewportHeight: '15rem',
			threshold: 100,
			onreachend: asked
		});
		const region = page.getByRole('region', { name: 'Rows' }).element() as HTMLElement;
		await expect.poll(mountedRows).toBeGreaterThan(0);
		expect(asked).not.toHaveBeenCalled();

		region.scrollTo({ top: region.scrollHeight });
		await expect.poll(() => asked.mock.calls.length).toBe(1);
		await new Promise((resolve) => setTimeout(resolve, 100));
		expect(asked).toHaveBeenCalledTimes(1);

		await view.rerender({ items: rows.slice(0, 120) });
		region.scrollTo({ top: region.scrollHeight });
		await expect.poll(() => asked.mock.calls.length).toBe(2);
	});

	it('is not called for an empty list', async () => {
		const asked = vi.fn();
		await render(VirtualList<string>, { items: [], item, estimate: '3rem', onreachend: asked });

		await new Promise((resolve) => setTimeout(resolve, 100));
		expect(asked).not.toHaveBeenCalled();
	});
});

describe('VirtualList header', () => {
	it('is drawn before the first item', async () => {
		await render(VirtualList<string>, {
			items: rows,
			item,
			estimate: '3rem',
			header: createRawSnippet(() => ({ render: () => '<h2>Rows</h2>' }))
		});

		const heading = page.getByRole('heading', { name: 'Rows' }).element();
		await expect.poll(mountedRows).toBeGreaterThan(0);
		const first = page.getByRole('listitem').elements()[0];
		expect(heading.compareDocumentPosition(first) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
	});
});

describe('VirtualList footer', () => {
	it('is reached by scrolling to the end of the list', async () => {
		await render(VirtualList<string>, {
			items: rows,
			item,
			estimate: '3rem',
			label: 'Rows',
			viewportHeight: '15rem',
			footer: createRawSnippet(() => ({ render: () => '<button>More rows</button>' }))
		});
		const region = page.getByRole('region', { name: 'Rows' }).element() as HTMLElement;
		await expect.poll(mountedRows).toBeGreaterThan(0);

		region.scrollTo({ top: region.scrollHeight });
		await expect.element(page.getByRole('button', { name: 'More rows' })).toBeVisible();
	});
});

describe('VirtualList edge cases', () => {
	it('mounts fewer rows with a smaller overscan', async () => {
		await mount({ overscan: 0 });
		await expect.poll(mountedRows).toBeGreaterThan(0);
		const tight = mountedRows();
		document.body.replaceChildren();

		await mount({ overscan: 30 });
		await expect.poll(mountedRows).toBeGreaterThan(tight);
	});

	it('draws nothing for an empty list with sizes', async () => {
		await mount({ items: [], estimate: undefined, size: () => 40 });

		await expect.element(page.getByRole('list')).toBeInTheDocument();
		expect(mountedRows()).toBe(0);
	});

	it('draws again after the list was emptied', async () => {
		const view = await render(VirtualList<string>, { items: rows, item, estimate: '3rem' });
		await expect.poll(mountedRows).toBeGreaterThan(0);

		await view.rerender({ items: [] });
		await expect.poll(mountedRows).toBe(0);

		await view.rerender({ items: rows });
		await expect.poll(mountedRows).toBeGreaterThan(0);
	});

	it('updates the announced size when items are added', async () => {
		const view = await render(VirtualList<string>, {
			items: rows.slice(0, 30),
			item,
			estimate: '3rem'
		});
		await expect.poll(mountedRows).toBeGreaterThan(0);
		const first = () => page.getByRole('listitem').elements()[0];
		expect(first().getAttribute('aria-setsize')).toBe('30');

		await view.rerender({ items: rows.slice(0, 50) });

		await expect.poll(() => first().getAttribute('aria-setsize')).toBe('50');
	});

	it('keeps the style it is given next to the room it reserves', async () => {
		await mount({ style: 'color: red' });

		const list = page.getByRole('list');
		await expect.element(list).toHaveStyle({ color: 'rgb(255, 0, 0)' });
		expect((list.element() as HTMLElement).style.paddingBlockEnd).not.toBe('');
	});

	it('draws its header and footer around an empty list', async () => {
		await mount({
			items: [],
			header: createRawSnippet(() => ({ render: () => '<h2>Rows</h2>' })),
			footer: createRawSnippet(() => ({ render: () => '<p>Nothing yet</p>' }))
		});

		await expect.element(page.getByRole('heading', { name: 'Rows' })).toBeInTheDocument();
		await expect.element(page.getByText('Nothing yet')).toBeInTheDocument();
	});

	it('calls onreachend at once when the whole list fits the viewport', async () => {
		const asked = vi.fn();
		await mount({ items: rows.slice(0, 2), onreachend: asked });

		await expect.poll(() => asked.mock.calls.length).toBe(1);
	});

	it('does not call onreachend while the end is farther than the threshold', async () => {
		const asked = vi.fn();
		await mount({ threshold: 0, onreachend: asked });
		await expect.poll(mountedRows).toBeGreaterThan(0);

		await new Promise((resolve) => setTimeout(resolve, 100));
		expect(asked).not.toHaveBeenCalled();
	});

	it('renders every item of a short list with sizes', async () => {
		await mount({ items: rows.slice(0, 5), estimate: undefined, size: () => 48 });

		await expect.poll(mountedRows).toBe(5);
	});
});
