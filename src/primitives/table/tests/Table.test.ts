import { page, userEvent } from 'vitest/browser';
import { describe, expect, it, vi } from 'vitest';
import { cleanup, render } from 'vitest-browser-svelte';
import { createRawSnippet } from 'svelte';

import '#lib/styles/index.css';
import { Table } from '#lib/primitives/table';
import TableHarness from './harness/Table.test.svelte';

const text = (value: string) => createRawSnippet(() => ({ render: () => `<span>${value}</span>` }));

describe('Table', () => {
	it('exposes table semantics', async () => {
		render(TableHarness);
		await expect.element(page.getByRole('table', { name: 'Team' })).toBeInTheDocument();
		await expect.element(page.getByRole('columnheader', { name: 'Name' })).toBeInTheDocument();
		await expect.element(page.getByRole('cell', { name: 'Ada' })).toBeInTheDocument();
		expect(page.getByRole('row').elements()).toHaveLength(3);
	});

	it('merges a custom class', async () => {
		render(Table.Root, { class: 'custom', 'data-testid': 'table', children: text('x') });
		await expect.element(page.getByTestId('table')).toHaveClass('table', 'custom');
	});

	it('compacts the cell padding in a narrow container only', async () => {
		const padding = () => getComputedStyle(page.getByRole('cell').first().element()).paddingTop;

		render(TableHarness, { width: '40rem' });
		const roomy = padding();
		cleanup();
		render(TableHarness, { width: '20rem' });

		expect(parseFloat(padding())).toBeLessThan(parseFloat(roomy));
	});

	it('marks a selected row', async () => {
		render(TableHarness);
		await expect
			.element(page.getByRole('row', { name: /Ada/ }))
			.toHaveAttribute('aria-selected', 'true');
		await expect
			.element(page.getByRole('row', { name: /Grace/ }))
			.not.toHaveAttribute('aria-selected');
	});

	it('makes a column sortable and reports its direction', async () => {
		const onsort = vi.fn();
		render(TableHarness, { sort: 'descending', onsort });
		await expect
			.element(page.getByRole('columnheader', { name: /Name/ }))
			.toHaveAttribute('aria-sort', 'descending');

		await page.getByRole('button', { name: /Name/ }).click();
		expect(onsort).toHaveBeenCalledOnce();
	});

	it('leaves a plain header unsortable', async () => {
		render(TableHarness);
		await expect
			.element(page.getByRole('columnheader', { name: 'Role' }))
			.not.toHaveAttribute('aria-sort');
		expect(page.getByRole('button').elements()).toHaveLength(0);
	});

	it('makes a labelled region keyboard scrollable', async () => {
		render(TableHarness, { regionLabel: 'Team table' });
		const region = page.getByRole('region', { name: 'Team table' });
		await userEvent.tab();
		await expect.element(region).toHaveFocus();
	});
});
