import { page } from 'vitest/browser';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';

import '#lib/styles/index.css';
import Harness from './harness/TypedValues.test.svelte';

const text = (id: string) => page.getByTestId(id);

describe('typed values', () => {
	it('binds a union-typed variable to a single Select without a cast', async () => {
		render(Harness);

		await page.getByRole('combobox', { name: 'Status' }).click();
		await page.getByRole('option', { name: 'Reading' }).click();

		await expect.element(text('status')).toHaveTextContent('reading');
		await expect.element(text('heard')).toHaveTextContent('select:reading');
	});

	it('keeps an unset Select value undefined until the user picks', async () => {
		render(Harness);
		await expect.element(text('optional')).toHaveTextContent('none');

		await page.getByRole('combobox', { name: 'Optional' }).click();
		await page.getByRole('option', { name: 'Done' }).click();

		await expect.element(text('optional')).toHaveTextContent('done');
	});

	it('binds an array of a union to a multiple Select, adding and removing', async () => {
		render(Harness);
		const trigger = page.getByRole('combobox', { name: 'Statuses' });

		await trigger.click();
		await page.getByRole('option', { name: 'All' }).click();
		await page.getByRole('option', { name: 'Reading' }).click();
		await expect.element(text('statuses')).toHaveTextContent('all,reading');
		await expect.element(text('heard')).toHaveTextContent('many:all+reading');

		await page.getByRole('option', { name: 'All' }).click();
		await expect.element(text('statuses')).toHaveTextContent('reading');
	});

	it('binds a union to a Combobox and reports it through onchange', async () => {
		render(Harness);

		await page.getByRole('combobox', { name: 'Search status' }).click();
		await page.getByRole('option', { name: 'All' }).click();

		await expect.element(text('combo')).toHaveTextContent('all');
		await expect.element(text('heard')).toHaveTextContent('combo:all');
	});

	it('binds an array of a union to a multiple Combobox', async () => {
		render(Harness);

		await page.getByRole('combobox', { name: 'Search statuses' }).click();
		await page.getByRole('option', { name: 'Done' }).click();

		await expect.element(text('combos')).toHaveTextContent('done');
	});

	it('binds a union to Menu.RadioGroup and checks the chosen item', async () => {
		render(Harness);
		await page.getByRole('button', { name: 'Layout' }).click();
		await expect
			.element(page.getByRole('menuitemradio', { name: 'List' }))
			.toHaveAttribute('aria-checked', 'true');

		await page.getByRole('menuitemradio', { name: 'Grid' }).click();

		await expect.element(text('layout')).toHaveTextContent('grid');
	});
});
