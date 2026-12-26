import { page } from 'vitest/browser';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';

import '#lib/styles/index.css';
import Harness from './harness/SelectControlled.test.svelte';

const warnings = (spy: { mock: { calls: unknown[][] } }) =>
	spy.mock.calls.filter(([message]) => String(message).includes('`bind:`'));

describe('controlled value', () => {
	afterEach(() => vi.restoreAllMocks());

	it('lets a native select take a plain value and an onchange without a binding warning', async () => {
		const warn = vi.spyOn(console, 'warn');
		render(Harness, { kind: 'native' });

		await page.getByLabelText('Country').selectOptions('be');

		await expect.element(page.getByTestId('received')).toHaveTextContent('BE');
		expect(warnings(warn)).toEqual([]);
	});

	it('lets a composed select take a plain value and an onchange without a binding warning', async () => {
		const warn = vi.spyOn(console, 'warn');
		render(Harness, { kind: 'custom' });

		await page.getByRole('combobox', { name: 'Country' }).click();
		await page.getByRole('option', { name: 'Belgium' }).click();

		await expect.element(page.getByTestId('received')).toHaveTextContent('BE');
		await expect.element(page.getByTestId('chosen')).toHaveTextContent('be');
		expect(warnings(warn)).toEqual([]);
	});

	it('lets a combobox take a plain value and an onchange without a binding warning', async () => {
		const warn = vi.spyOn(console, 'warn');
		render(Harness, { kind: 'combobox' });

		await page.getByRole('combobox', { name: 'Country' }).click();
		await page.getByRole('option', { name: 'Belgium' }).click();

		await expect.element(page.getByTestId('received')).toHaveTextContent('BE');
		await expect.element(page.getByTestId('chosen')).toHaveTextContent('be');
		expect(warnings(warn)).toEqual([]);
	});

	it('lets a multiple combobox take a plain value and an onchange without a binding warning', async () => {
		const warn = vi.spyOn(console, 'warn');
		render(Harness, { kind: 'multiple' });

		await page.getByRole('combobox', { name: 'Country' }).click();
		await page.getByRole('option', { name: 'Belgium' }).click();

		await expect.element(page.getByTestId('received')).toHaveTextContent('1');
		await expect.element(page.getByTestId('chosen')).toHaveTextContent('be');
		expect(warnings(warn)).toEqual([]);
	});
});
