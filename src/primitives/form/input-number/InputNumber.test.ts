import { page, userEvent } from 'vitest/browser';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';

import '#lib/styles/index.css';
import { setTheme } from '#lib/styles/theming/theme';
import { hasFocusShadow, hidesDefaultRing, pinFocusTokens, tabTo } from '#lib/testing/focus';
import InputNumber from './InputNumber.svelte';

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

	describe('text', () => {
		it.each([
			['letters', 'ab1c2', '12'],
			['an exponent', '1e5', '15'],
			['a second separator', '1.2.3', '1.23'],
			['too many decimals', '1.2345', '1.23']
		])('drops %s while typing', async (_, typed, expected) => {
			render(InputNumber, { label: 'Price', decimals: 2 });
			const input = page.getByRole('spinbutton', { name: 'Price' });

			await userEvent.type(input, typed);

			await expect.element(input).toHaveValue(expected);
		});

		it('accepts a minus sign only when negative numbers are allowed', async () => {
			render(InputNumber, { label: 'A' });
			render(InputNumber, { label: 'B', min: 0 });

			await userEvent.type(page.getByRole('spinbutton', { name: 'A' }), '-4');
			await userEvent.type(page.getByRole('spinbutton', { name: 'B' }), '-4');

			await expect.element(page.getByRole('spinbutton', { name: 'A' })).toHaveValue('-4');
			await expect.element(page.getByRole('spinbutton', { name: 'B' })).toHaveValue('4');
		});

		it('rejects a pasted text that is not a number', async () => {
			render(InputNumber, { label: 'Qty' });
			const input = page.getByRole('spinbutton', { name: 'Qty' });
			await input.fill('12');

			const field = input.element() as HTMLInputElement;
			field.value = '12abc';
			field.dispatchEvent(new Event('input', { bubbles: true }));

			await expect.element(input).toHaveValue('12');
		});

		it('formats the number with grouping and fixed decimals once left', async () => {
			render(InputNumber, { label: 'Price', locale: 'en-US', step: 0.01 });
			const input = page.getByRole('spinbutton', { name: 'Price' });

			await userEvent.type(input, '1234.5');
			await expect.element(input).toHaveValue('1,234.5');
			await userEvent.tab();

			await expect.element(input).toHaveValue('1,234.50');
		});

		it('shows the number without trailing zeros while editing', async () => {
			render(InputNumber, { label: 'Price', locale: 'en-US', value: 1234.5, step: 0.01 });
			const input = page.getByRole('spinbutton', { name: 'Price' });
			await expect.element(input).toHaveValue('1,234.50');

			await input.click();

			await expect.element(input).toHaveValue('1,234.5');
		});

		it('uses the separator of the locale and turns a typed dot into it', async () => {
			render(InputNumber, { label: 'Prix', locale: 'fr-FR', step: 0.01 });
			const input = page.getByRole('spinbutton', { name: 'Prix' });

			await userEvent.type(input, '3.5');

			await expect.element(input).toHaveValue('3,5');
		});

		it('clamps the number to its bounds once left', async () => {
			render(InputNumber, { label: 'Qty', min: 0, max: 10 });
			const input = page.getByRole('spinbutton', { name: 'Qty' });

			await userEvent.type(input, '99');
			await userEvent.tab();

			await expect.element(input).toHaveValue('10');
		});

		it('publishes its number as the spin button value', async () => {
			render(InputNumber, { label: 'Price', value: 1234.5, step: 0.01, locale: 'en-US' });
			const input = page.getByRole('spinbutton', { name: 'Price' });

			await expect.element(input).toHaveAttribute('aria-valuenow', '1234.5');
			await expect.element(input).toHaveAttribute('aria-valuetext', '1,234.50');
		});

		it('submits the plain number under its name', async () => {
			render(InputNumber, { label: 'Price', name: 'price', value: 1234.5, locale: 'en-US' });

			const hidden = document.querySelector<HTMLInputElement>('input[name="price"]');

			expect(hidden?.value).toBe('1234.5');
		});
	});

	describe('stepper', () => {
		it('increases and decreases the number by its step', async () => {
			render(InputNumber, { label: 'Qty', value: 5, step: 5 });
			const input = page.getByRole('spinbutton', { name: 'Qty' });

			await page.getByRole('button', { name: 'Increase' }).click();
			await expect.element(input).toHaveValue('10');

			await page.getByRole('button', { name: 'Decrease' }).click();
			await page.getByRole('button', { name: 'Decrease' }).click();
			await expect.element(input).toHaveValue('0');
		});

		it('starts from zero when the field is empty', async () => {
			render(InputNumber, { label: 'Qty' });

			await page.getByRole('button', { name: 'Increase' }).click();

			await expect.element(page.getByRole('spinbutton', { name: 'Qty' })).toHaveValue('1');
		});

		it('stops at the bounds', async () => {
			render(InputNumber, { label: 'Qty', value: 10, min: 0, max: 10 });

			await expect.element(page.getByRole('button', { name: 'Increase' })).toBeDisabled();
			await expect.element(page.getByRole('button', { name: 'Decrease' })).toBeEnabled();
		});

		it('is disabled with the field', async () => {
			render(InputNumber, { label: 'Qty', disabled: true });

			await expect.element(page.getByRole('button', { name: 'Increase' })).toBeDisabled();
			await expect.element(page.getByRole('button', { name: 'Decrease' })).toBeDisabled();
		});

		it('is locked when the field is read-only', async () => {
			render(InputNumber, { label: 'Qty', readonly: true, value: 3 });

			await expect.element(page.getByRole('button', { name: 'Increase' })).toBeDisabled();
		});

		it('keeps the keyboard focus on the field', async () => {
			render(InputNumber, { label: 'Qty' });

			await page.getByRole('button', { name: 'Increase' }).click();

			expect(document.activeElement).toBe(page.getByRole('spinbutton').element());
		});

		it('stays out of the tab order', async () => {
			render(InputNumber, { label: 'Qty' });
			const input = page.getByRole('spinbutton', { name: 'Qty' }).element();

			await tabTo(input);
			await userEvent.tab();

			expect(document.activeElement).not.toBe(input);
			expect(document.activeElement?.closest('.control')).toBeNull();
		});

		it('is hidden when stepper is off', async () => {
			render(InputNumber, { label: 'A', stepper: false });

			expect(page.getByRole('button', { name: 'Increase' }).elements()).toHaveLength(0);
		});

		it('keeps the field raised while the pointer is over a button', async () => {
			await setTheme('neo-brutalism');
			render(InputNumber, { label: 'Qty' });
			const input = page.getByRole('spinbutton', { name: 'Qty' });
			const control = input.element().closest('.surface') as HTMLElement;
			const before = control.getBoundingClientRect().left;

			await input.hover();
			await expect
				.poll(() => Math.round(control.getBoundingClientRect().left - before))
				.not.toBe(0);
			await expect.poll(() => control.getAnimations().length).toBe(0);
			const raised = control.getBoundingClientRect().left;

			await page.getByRole('button', { name: 'Increase' }).hover();
			await expect.poll(() => control.getAnimations().length).toBe(0);

			expect(control.getBoundingClientRect().left).toBe(raised);
		});

		it('reacts to the pointer only over the field itself', async () => {
			render(InputNumber, { label: 'Qty', stepper: false });
			const field = page.getByRole('spinbutton', { name: 'Qty' }).element();
			const control = field.closest('.control') as HTMLElement;

			expect(control.getBoundingClientRect().height).toBe(field.getBoundingClientRect().height);
		});

		it('highlights a button under the pointer, but not a disabled one', async () => {
			render(InputNumber, { label: 'Qty', value: 10, max: 10 });
			const increase = page.getByRole('button', { name: 'Increase' });
			const decrease = page.getByRole('button', { name: 'Decrease' });
			const fill = (button: typeof increase) => getComputedStyle(button.element()).backgroundColor;
			const before = fill(decrease);

			await decrease.hover();
			await expect.poll(() => fill(decrease)).not.toBe(before);

			const disabledBefore = fill(increase);
			await increase.hover({ force: true });
			expect(fill(increase)).toBe(disabledBefore);
		});

		it('keeps the field in editing state when a button is pressed', async () => {
			render(InputNumber, { label: 'Price', locale: 'en-US', value: 1234, step: 0.01 });
			const input = page.getByRole('spinbutton', { name: 'Price' });
			await input.click();

			await page.getByRole('button', { name: 'Increase' }).click();

			await expect.element(input).toHaveValue('1,234.01');
			expect(document.activeElement).toBe(input.element());
		});

		it('keeps the typed number clear of the buttons', async () => {
			render(InputNumber, { label: 'Price', suffix: '€' });

			const input = page.getByRole('spinbutton', { name: 'Price' }).element();
			const suffix = page.getByText('€').element();
			const buttons = page.getByRole('button', { name: 'Increase' }).element();

			expect(suffix.getBoundingClientRect().right).toBeLessThanOrEqual(
				buttons.getBoundingClientRect().left
			);
			expect(input.getBoundingClientRect().right).toBeGreaterThan(
				buttons.getBoundingClientRect().right - 1
			);
		});
	});

	describe('suffix', () => {
		it('shows the symbol and describes the input with it', async () => {
			render(InputNumber, { label: 'Price', suffix: '€' });

			await expect.element(page.getByText('€')).toBeVisible();
			await expect
				.element(page.getByRole('spinbutton', { name: 'Price' }))
				.toHaveAccessibleDescription('€');
		});

		it('keeps an existing description next to the symbol', async () => {
			render(InputNumber, {
				label: 'Price',
				suffix: '€',
				'aria-describedby': 'hint'
			});
			const hint = document.createElement('p');
			hint.id = 'hint';
			hint.textContent = 'Tax included';
			document.body.append(hint);

			await expect
				.element(page.getByRole('spinbutton', { name: 'Price' }))
				.toHaveAccessibleDescription('Tax included €');
			hint.remove();
		});

		it('keeps the typed number clear of the symbol', async () => {
			render(InputNumber, { label: 'Price', suffix: 'EUR/month' });

			const input = page.getByRole('spinbutton', { name: 'Price' }).element();
			const suffix = page.getByText('EUR/month').element();
			const textEnd =
				input.getBoundingClientRect().right - parseFloat(getComputedStyle(input).paddingRight);

			expect(suffix.getBoundingClientRect().left).toBeGreaterThanOrEqual(textEnd);
		});

		it('draws no symbol without a suffix', async () => {
			render(InputNumber, { label: 'Price' });

			await expect
				.element(page.getByRole('spinbutton', { name: 'Price' }))
				.not.toHaveAccessibleDescription();
		});
	});
});
