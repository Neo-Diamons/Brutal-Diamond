import { page } from 'vitest/browser';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { createRawSnippet } from 'svelte';

import '#lib/styles/index.css';
import { pinFocusTokens, tabTo } from '#lib/testing/focus';
import AttrsHarness from './harness/TableAttrs.test.svelte';
import TableHarness from './harness/Table.test.svelte';
import { Table } from '#lib/primitives/table';

const parts = [
	['root', 'x-root'],
	['caption', 'x-caption'],
	['header', 'x-header'],
	['body', 'x-body'],
	['footer', 'x-footer'],
	['row', 'x-row'],
	['head', 'x-head'],
	['cell', 'x-cell']
] as const;

describe('Table attributes', () => {
	it.each(parts)('keeps the custom class and attributes of the %s', async (testId, className) => {
		render(AttrsHarness);
		const element = page.getByTestId(testId);
		await expect.element(element).toHaveClass(className);
		await expect.element(element).toHaveAttribute('data-testid', testId);
	});
});

describe('Table scroll region', () => {
	it('is not a region and stays out of the tab order without a label', async () => {
		render(TableHarness);
		expect(page.getByRole('region').elements()).toHaveLength(0);

		await tabTo(document.body, 1);
		expect(document.activeElement).toBe(document.body);
	});

	it('becomes keyboard focusable once its content overflows, even without a label', async () => {
		const wide = createRawSnippet(() => ({
			render: () => '<tbody><tr><td style="min-width: 4000px">Wide</td></tr></tbody>'
		}));
		render(Table.Root, { 'aria-label': 'Wide', children: wide });
		const scroll = document.querySelector('.scroll') as HTMLElement;

		await expect.poll(() => scroll.getAttribute('tabindex')).toBe('0');
		await tabTo(scroll);
		expect(document.activeElement).toBe(scroll);
	});

	it('names the region with its label', async () => {
		render(TableHarness, { regionLabel: 'Team table' });
		await expect.element(page.getByRole('region', { name: 'Team table' })).toBeInTheDocument();
	});
});

describe('Table focus', () => {
	it('shows the focus shadow on a keyboard-focused scroll region', async () => {
		const unpin = pinFocusTokens();
		try {
			render(TableHarness, { regionLabel: 'Team table' });
			const region = page.getByRole('region', { name: 'Team table' }).element();
			await tabTo(region);
			expect(getComputedStyle(region).boxShadow).toContain('rgb(1, 2, 3)');
		} finally {
			unpin();
		}
	});

	it('shows the focus shadow on a keyboard-focused sort button', async () => {
		const unpin = pinFocusTokens();
		try {
			render(TableHarness, { onsort: () => {} });
			const button = page.getByRole('button', { name: /Name/ }).element();
			await tabTo(button);
			expect(getComputedStyle(button).boxShadow).toContain('rgb(1, 2, 3)');
		} finally {
			unpin();
		}
	});
});

describe('Table sort button', () => {
	it('is reachable with the keyboard', async () => {
		render(TableHarness, { onsort: () => {} });
		await tabTo(page.getByRole('button', { name: /Name/ }).element());
		await expect.element(page.getByRole('button', { name: /Name/ })).toHaveFocus();
	});
});

describe('Table row selection', () => {
	it('treats an explicit selected=false like an unselected row', async () => {
		render(TableHarness);
		await expect
			.element(page.getByRole('row', { name: /Grace/ }))
			.not.toHaveAttribute('aria-selected');
	});
});

describe('Table theming', () => {
	it('paints a selected row from its tokens', async () => {
		document.body.style.setProperty('--table-row-selected-bg', 'rgb(1, 2, 3)');
		document.body.style.setProperty('--table-row-selected-marker', 'inset 4px 0 0 rgb(4, 5, 6)');
		try {
			render(AttrsHarness);
			const row = page.getByTestId('row').element();
			const cell = page.getByTestId('cell').element();
			expect(getComputedStyle(row).backgroundColor).toBe('rgb(1, 2, 3)');
			expect(getComputedStyle(cell).boxShadow).toContain('rgb(4, 5, 6)');
		} finally {
			document.body.style.removeProperty('--table-row-selected-bg');
			document.body.style.removeProperty('--table-row-selected-marker');
		}
	});

	it('does not mark an unselected row', async () => {
		document.body.style.setProperty('--table-row-selected-marker', 'inset 4px 0 0 rgb(4, 5, 6)');
		try {
			render(AttrsHarness);
			const head = page.getByTestId('head').element();
			expect(getComputedStyle(head).boxShadow).not.toContain('rgb(4, 5, 6)');
		} finally {
			document.body.style.removeProperty('--table-row-selected-marker');
		}
	});

	it('highlights a hovered row from its token', async () => {
		document.body.style.setProperty('--table-row-hover-bg', 'rgb(7, 8, 9)');
		try {
			render(TableHarness);
			const row = page.getByRole('row', { name: /Grace/ });
			await row.hover();
			expect(getComputedStyle(row.element()).backgroundColor).toBe('rgb(7, 8, 9)');
		} finally {
			document.body.style.removeProperty('--table-row-hover-bg');
		}
	});
});
