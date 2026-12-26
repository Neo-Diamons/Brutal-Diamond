import { page } from 'vitest/browser';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { createRawSnippet } from 'svelte';
import VirtualList from '#lib/primitives/virtual-list/VirtualList.svelte';
import { rows, item, mount, mountedRows } from './helpers';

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
