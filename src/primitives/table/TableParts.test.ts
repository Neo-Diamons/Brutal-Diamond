import { page, userEvent } from 'vitest/browser';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';

import '../../styles/index.css';
import TableFullHarness from './TableFullHarness.test.svelte';

const heading = () => page.getByRole('columnheader', { name: /Name/ });

describe('Table parts', () => {
	it('titles the table with its caption', async () => {
		render(TableFullHarness);
		await expect.element(page.getByRole('table', { name: 'Hours' })).toBeInTheDocument();
	});

	it('groups rows into header, body and footer', async () => {
		render(TableFullHarness);
		expect(page.getByRole('rowgroup').elements()).toHaveLength(3);
		await expect.element(page.getByTestId('footer')).toHaveTextContent('Total 42');
	});

	it('scopes header cells to their column by default and honours an override', async () => {
		render(TableFullHarness);
		await expect.element(heading()).toHaveAttribute('scope', 'col');
		await expect.element(page.getByTestId('custom-scope')).toHaveAttribute('scope', 'row');
		await expect
			.element(page.getByRole('rowheader', { name: 'Total' }))
			.toHaveAttribute('scope', 'row');
	});

	it('does not mark a row as selected by default', async () => {
		render(TableFullHarness);
		await expect.element(page.getByTestId('row')).not.toHaveAttribute('aria-selected');
	});

	it.each(['start', 'center', 'end'] as const)(
		'aligns cells and headers to the %s',
		async (align) => {
			render(TableFullHarness, { align });
			const expected = { start: 'start', center: 'center', end: 'end' }[align];
			expect(getComputedStyle(page.getByTestId('cell').element()).textAlign).toBe(expected);
			expect(getComputedStyle(heading().element()).textAlign).toBe(expected);
		}
	);

	it('shows a different arrow for each sort direction', async () => {
		const arrows: string[] = [];
		for (const sort of ['none', 'ascending', 'descending'] as const) {
			render(TableFullHarness, { sort, onsort: vi.fn() });
			const indicators = document.querySelectorAll('.indicator');
			const headers = document.querySelectorAll('thead th');
			expect(headers[headers.length - 2]).toHaveAttribute('aria-sort', sort);
			arrows.push(indicators[indicators.length - 1]?.textContent ?? '');
		}
		expect(new Set(arrows).size).toBe(3);
	});

	it('hides the sort arrow from assistive technology', async () => {
		render(TableFullHarness, { sort: 'ascending', onsort: vi.fn() });
		await expect.element(page.getByRole('button', { name: 'Name' })).toBeInTheDocument();
	});

	it('sorts again on every click and on the keyboard', async () => {
		const onsort = vi.fn();
		render(TableFullHarness, { onsort });
		const button = page.getByRole('button', { name: /Name/ });

		await button.click();
		await button.click();
		expect(onsort).toHaveBeenCalledTimes(2);

		button.element().focus();
		await userEvent.keyboard('{Enter}');
		expect(onsort).toHaveBeenCalledTimes(3);
	});

	it('ignores the sort direction on a column without onsort', async () => {
		render(TableFullHarness, { sort: 'ascending' });
		await expect.element(heading()).not.toHaveAttribute('aria-sort');
	});
});
