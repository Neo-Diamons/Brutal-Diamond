import { page as screen, userEvent } from 'vitest/browser';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';

import '#lib/styles/index.css';
import Pagination from '#lib/primitives/pagination/Pagination.svelte';

const pageButton = (n: number) => screen.getByRole('button', { name: `Page ${n}`, exact: true });

describe('Pagination', () => {
	it('is a navigation landmark named Pagination', async () => {
		render(Pagination, { pageCount: 5 });
		await expect.element(screen.getByRole('navigation', { name: 'Pagination' })).toBeVisible();
	});

	it('marks the current page', async () => {
		render(Pagination, { pageCount: 5, page: 3 });

		await expect.element(pageButton(3)).toHaveAttribute('aria-current', 'page');
		await expect.element(pageButton(2)).not.toHaveAttribute('aria-current');
	});

	it('goes to the page that is clicked', async () => {
		const onpagechange = vi.fn();
		render(Pagination, { pageCount: 5, onpagechange });

		await pageButton(3).click();

		expect(onpagechange).toHaveBeenCalledWith(3);
		await expect.element(pageButton(3)).toHaveAttribute('aria-current', 'page');
	});

	it('does not report a click on the current page', async () => {
		const onpagechange = vi.fn();
		render(Pagination, { pageCount: 5, page: 2, onpagechange });

		await pageButton(2).click();

		expect(onpagechange).not.toHaveBeenCalled();
	});

	it('steps with the previous and next buttons', async () => {
		render(Pagination, { pageCount: 5, page: 3 });

		await screen.getByRole('button', { name: 'Next page' }).click();
		await expect.element(pageButton(4)).toHaveAttribute('aria-current', 'page');

		await screen.getByRole('button', { name: 'Previous page' }).click();
		await screen.getByRole('button', { name: 'Previous page' }).click();
		await expect.element(pageButton(2)).toHaveAttribute('aria-current', 'page');
	});

	it('disables previous on the first page and next on the last', async () => {
		const { rerender } = await render(Pagination, { pageCount: 5, page: 1 });
		await expect.element(screen.getByRole('button', { name: 'Previous page' })).toBeDisabled();
		await expect.element(screen.getByRole('button', { name: 'Next page' })).toBeEnabled();

		await rerender({ pageCount: 5, page: 5 });
		await expect.element(screen.getByRole('button', { name: 'Next page' })).toBeDisabled();
	});

	it('collapses far pages into a gap', async () => {
		render(Pagination, { pageCount: 20, page: 10, boundaryCount: 1, showEllipsis: true });

		await expect.element(pageButton(1)).toBeVisible();
		await expect.element(pageButton(10)).toBeVisible();
		await expect.element(pageButton(20)).toBeVisible();
		await expect.element(pageButton(5)).not.toBeInTheDocument();
	});

	it('shows more neighbours with siblingCount', async () => {
		render(Pagination, { pageCount: 30, page: 10, siblingCount: 2 });

		await expect.element(pageButton(8)).toBeVisible();
		await expect.element(pageButton(12)).toBeVisible();
	});

	it.each([
		[2.5, 'Page 2'],
		[NaN, 'Page 1']
	])('shows page %s as a whole page', async (current, name) => {
		render(Pagination, { pageCount: 5, page: current });

		await expect
			.element(screen.getByRole('button', { name, exact: true }))
			.toHaveAttribute('aria-current', 'page');
	});

	it('steps by whole pages from a fractional page and page count', async () => {
		const onpagechange = vi.fn();
		render(Pagination, { pageCount: 5.9, page: 2.5, showFirstLast: true, onpagechange });

		await screen.getByRole('button', { name: 'Next page' }).click();
		await screen.getByRole('button', { name: 'Last page' }).click();

		expect(onpagechange.mock.calls).toEqual([[3], [5]]);
		await expect.element(screen.getByRole('button', { name: 'Next page' })).toBeDisabled();
	});

	it('disables every control when disabled', async () => {
		const onpagechange = vi.fn();
		render(Pagination, { pageCount: 5, page: 3, disabled: true, onpagechange });

		const buttons = screen.getByRole('button').elements();
		expect(buttons.length).toBeGreaterThan(0);
		for (const button of buttons) expect(button).toBeDisabled();
		expect(onpagechange).not.toHaveBeenCalled();
	});

	it('can be reached and activated with the keyboard', async () => {
		const onpagechange = vi.fn();
		render(Pagination, { pageCount: 5, page: 1, onpagechange });

		await userEvent.tab();
		await expect.element(pageButton(2)).toHaveFocus();
		await userEvent.keyboard('{Enter}');

		expect(onpagechange).toHaveBeenCalledWith(2);
	});

	it('skips the current page when tabbing', async () => {
		render(Pagination, { pageCount: 5, page: 2 });

		await userEvent.tab();
		await userEvent.tab();
		await userEvent.tab();
		await expect.element(pageButton(2)).not.toHaveFocus();
		await expect.element(pageButton(3)).toHaveFocus();
	});

	it('lets the consumer rename the landmark', async () => {
		render(Pagination, { pageCount: 5, 'aria-label': 'Results pages' });
		await expect.element(screen.getByRole('navigation', { name: 'Results pages' })).toBeVisible();
	});
});

describe('Pagination options', () => {
	const button = (name: string) => screen.getByRole('button', { name, exact: true });

	it('hides the first, last and skip buttons by default', async () => {
		render(Pagination, { pageCount: 20, page: 10 });

		await expect.element(button('First page')).not.toBeInTheDocument();
		await expect.element(button('Last page')).not.toBeInTheDocument();
		await expect.element(button('Skip back 5 pages')).not.toBeInTheDocument();
	});

	it('jumps to the first and last page with showFirstLast', async () => {
		render(Pagination, { pageCount: 20, page: 10, showFirstLast: true });

		await button('Last page').click();
		await expect.element(pageButton(20)).toHaveAttribute('aria-current', 'page');
		await expect.element(button('Last page')).toBeDisabled();

		await button('First page').click();
		await expect.element(pageButton(1)).toHaveAttribute('aria-current', 'page');
		await expect.element(button('First page')).toBeDisabled();
	});

	it('moves by skip pages and stops at the ends', async () => {
		const onpagechange = vi.fn();
		render(Pagination, { pageCount: 20, page: 10, skip: 5, onpagechange });

		await button('Skip forward 5 pages').click();
		expect(onpagechange).toHaveBeenLastCalledWith(15);

		await button('Skip forward 5 pages').click();
		await button('Skip forward 5 pages')
			.click({ force: true })
			.catch(() => {});
		expect(onpagechange).toHaveBeenLastCalledWith(20);

		await expect.element(button('Skip forward 5 pages')).toBeDisabled();
		await button('Skip back 5 pages').click();
		expect(onpagechange).toHaveBeenLastCalledWith(15);
	});

	it('removes the previous and next buttons with showPrevNext false', async () => {
		render(Pagination, { pageCount: 5, showPrevNext: false });

		await expect.element(button('Previous page')).not.toBeInTheDocument();
		await expect.element(button('Next page')).not.toBeInTheDocument();
	});

	it('keeps boundaryCount pages at each end', async () => {
		render(Pagination, { pageCount: 30, page: 15, boundaryCount: 2 });

		for (const n of [1, 2, 15, 29, 30]) await expect.element(pageButton(n)).toBeVisible();
		await expect.element(pageButton(3)).not.toBeInTheDocument();
	});

	it('shows only the current page with no siblings and no boundary', async () => {
		render(Pagination, {
			pageCount: 30,
			page: 15,
			siblingCount: 0,
			boundaryCount: 0,
			showPrevNext: false,
			skip: 0
		});

		const buttons = screen.getByRole('button').elements();
		expect(buttons).toHaveLength(1);
		await expect.element(pageButton(15)).toBeVisible();
	});

	it('leaves out the gaps by default and shows them with showEllipsis', async () => {
		const { container } = await render(Pagination, { pageCount: 30, page: 15 });
		expect(container.textContent).not.toContain('…');

		const { container: withGaps } = await render(Pagination, {
			pageCount: 30,
			page: 15,
			showEllipsis: true
		});
		expect(withGaps.textContent).toContain('…');
	});

	it('keeps the same number of controls on the first, middle and last page', async () => {
		const counts: number[] = [];
		const { rerender } = await render(Pagination, { pageCount: 40, page: 1 });
		for (const page of [1, 2, 20, 39, 40]) {
			await rerender({ pageCount: 40, page });
			counts.push(screen.getByRole('button').elements().length);
		}

		expect(new Set(counts).size).toBe(1);
	});

	it('disables the extra buttons when the bar is disabled', async () => {
		render(Pagination, { pageCount: 20, page: 10, showFirstLast: true, skip: 5, disabled: true });

		for (const element of screen.getByRole('button').elements()) expect(element).toBeDisabled();
	});
});

describe('Pagination layout', () => {
	it('gives every control the same size, whatever its content', async () => {
		render(Pagination, { pageCount: 40, page: 22 });

		const sizes = screen
			.getByRole('button')
			.elements()
			.map((button) => {
				const { width, height } = button.getBoundingClientRect();
				return `${width}x${height}`;
			});

		expect(new Set(sizes).size).toBe(1);
	});
});
