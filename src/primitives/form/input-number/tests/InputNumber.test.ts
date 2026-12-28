import { page, userEvent } from 'vitest/browser';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import '#lib/styles/index.css';
import '#lib/styles/theming/themes/neo-brutalism/index.css';
import '#lib/styles/theming/modes/dark.css';
import '#lib/styles/theming/themes/modern/index.css';
import '#lib/styles/theming/themes/outline/index.css';
import { hasFocusShadow, hidesDefaultRing, pinFocusTokens, tabTo } from '#lib/testing/focus';
import InputNumber from '#lib/primitives/form/input-number/InputNumber.svelte';

describe('InputNumber', () => {
	it('is a spin button labelled by its label', async () => {
		render(InputNumber, { label: 'Price' });

		await expect.element(page.getByRole('spinbutton', { name: 'Price' })).toBeInTheDocument();
	});

	it('reflects typed digits in its value', async () => {
		render(InputNumber, { label: 'Price', decimals: 1 });
		const input = page.getByRole('spinbutton', { name: 'Price' });

		await input.fill('42.5');

		await expect.element(input).toHaveValue('42.5');
	});

	it('shows the initial value', async () => {
		render(InputNumber, { label: 'Price', value: 12 });

		await expect.element(page.getByRole('spinbutton', { name: 'Price' })).toHaveValue('12');
	});

	it('steps with the keyboard within its bounds', async () => {
		render(InputNumber, { label: 'Qty', value: 9, min: 0, max: 10 });
		const input = page.getByRole('spinbutton', { name: 'Qty' });

		await input.click();
		await userEvent.keyboard('{ArrowUp}');
		await userEvent.keyboard('{ArrowUp}');

		await expect.element(input).toHaveValue('10');
	});

	it('marks a required input', async () => {
		render(InputNumber, { label: 'Qty', required: true });

		await expect.element(page.getByRole('spinbutton', { name: /Qty/ })).toBeRequired();
	});

	it('flags an invalid input', async () => {
		render(InputNumber, { label: 'Qty', 'aria-invalid': true });

		await expect.element(page.getByRole('spinbutton', { name: 'Qty' })).toBeInvalid();
	});

	it('cannot be edited when disabled', async () => {
		render(InputNumber, { label: 'Qty', disabled: true });

		await expect.element(page.getByRole('spinbutton', { name: 'Qty' })).toBeDisabled();
	});

	it('shows the focus shadow instead of the default ring on keyboard focus', async () => {
		const unpin = pinFocusTokens();
		try {
			render(InputNumber, { label: 'Qty' });
			const input = page.getByRole('spinbutton', { name: 'Qty' }).element();

			await tabTo(input);

			await vi.waitFor(() => expect(hasFocusShadow(input)).toBe(true));
			expect(hidesDefaultRing(input)).toBe(true);
		} finally {
			unpin();
		}
	});
});

describe('InputNumber given unusable decimals', () => {
	it.each([
		[-1, '3'],
		[NaN, '3'],
		[101, '3.25']
	])('still renders with %s decimals', async (decimals, shown) => {
		render(InputNumber, { label: 'Weight', locale: 'en-US', decimals, value: 3.25 });

		await expect.element(page.getByRole('spinbutton', { name: 'Weight' })).toHaveValue(shown);
	});

	it('accepts typed decimals up to a fractional count rounded down', async () => {
		render(InputNumber, { label: 'Weight', locale: 'en-US', decimals: 1.5 });
		const input = page.getByRole('spinbutton', { name: 'Weight' });

		await input.click();
		await userEvent.keyboard('2.75');

		await expect.element(input).toHaveValue('2.7');
	});
});
