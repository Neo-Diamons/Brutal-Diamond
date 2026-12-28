import '@fontsource-variable/karla';
import '#lib/styles/index.css';
import { page, userEvent } from 'vitest/browser';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';

import Harness from './harness/SelectMultiple.test.svelte';

const trigger = () => page.getByRole('combobox', { name: 'Tags' });

describe('Select.Root multiple', () => {
	it('keeps the list open and chooses several items', async () => {
		render(Harness);
		await trigger().click();

		await page.getByRole('option', { name: 'Alpha' }).click();
		await page.getByRole('option', { name: 'Beta' }).click();

		await expect.element(page.getByTestId('value')).toHaveTextContent('a,b');
		await expect.element(trigger()).toHaveAttribute('aria-expanded', 'true');
		await expect
			.element(page.getByRole('option', { name: 'Alpha' }))
			.toHaveAttribute('aria-selected', 'true');
	});

	it('shows the chosen labels as chips in the trigger', async () => {
		render(Harness, { value: ['a', 'b'] });
		const chips = page.getByRole('list', { name: 'Selected' });

		await expect.element(chips.getByText('Alpha')).toBeVisible();
		await expect.element(chips.getByText('Beta')).toBeVisible();
	});

	it('keeps the placeholder after the chips', async () => {
		render(Harness, { value: ['a'] });

		await expect.element(trigger().getByText('Pick tags')).toBeVisible();
	});

	it('keeps one chip and counts the others when compact', async () => {
		render(Harness, { value: ['a', 'b'], compact: true });
		const chips = page.getByRole('list', { name: 'Selected' });

		await expect.element(chips.getByText('Alpha')).toBeVisible();
		await expect.element(chips.getByText('Beta')).not.toBeInTheDocument();
		await expect.element(chips.getByText('+1')).toBeVisible();
	});

	it('drops the chip of a chosen item that is removed', async () => {
		const { rerender } = await render(Harness, { value: ['a', 'b'] });
		const chips = page.getByRole('list', { name: 'Selected' });

		await rerender({ withAlpha: false });

		await expect.element(chips.getByText('Alpha')).not.toBeInTheDocument();
		await expect.element(chips.getByText('Beta')).toBeVisible();
	});

	it('unchooses an item picked again and reports the new list', async () => {
		const onchange = vi.fn();
		render(Harness, { value: ['a', 'b'], onchange });
		await trigger().click();

		await page.getByRole('option', { name: 'Alpha' }).click();

		expect(onchange).toHaveBeenCalledWith(['b']);
		await expect.element(page.getByTestId('value')).toHaveTextContent('b');
	});

	it('marks the list as multiselectable', async () => {
		render(Harness);
		await trigger().click();

		await expect.element(page.getByRole('listbox')).toHaveAttribute('aria-multiselectable', 'true');
	});

	it('toggles the highlighted item from the keyboard', async () => {
		render(Harness);
		(trigger().element() as HTMLElement).focus();

		await userEvent.keyboard('{ArrowDown}{Enter}{ArrowDown}{Enter}');

		await expect.element(page.getByTestId('value')).toHaveTextContent('a,b');
		await expect.element(trigger()).toHaveAttribute('aria-expanded', 'true');
	});

	it('does not choose a disabled item', async () => {
		render(Harness);
		await trigger().click();

		await page.getByRole('option', { name: 'Gamma' }).click({ force: true });

		await expect.element(page.getByTestId('value')).toHaveTextContent('none');
	});

	it('submits one field per chosen value', async () => {
		render(Harness, { value: ['a', 'b'] });

		const fields = document.querySelectorAll<HTMLInputElement>('input[name="tags"]');

		expect(Array.from(fields, (field) => field.value)).toEqual(['a', 'b']);
	});

	it('blocks form validation until an item is chosen when required', async () => {
		render(Harness, { required: true });
		const form = document.createElement('form');
		const root = document.querySelector('.field-group')!.parentElement!;
		form.append(...root.childNodes);
		root.append(form);

		expect(form.checkValidity()).toBe(false);

		await trigger().click();
		await page.getByRole('option', { name: 'Alpha' }).click();

		expect(form.checkValidity()).toBe(true);
	});
});
