import { page, userEvent } from 'vitest/browser';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import '#lib/styles/index.css';
import { setLocale } from '#lib/utils/i18n/locale.svelte';
import InputNumber from '#lib/primitives/form/input-number/InputNumber.svelte';
import { paste, field } from './helpers';

describe('InputNumber without execCommand', () => {
	it('still types the locale separator when the browser cannot insert it', async () => {
		const exec = vi.spyOn(document, 'execCommand').mockReturnValue(false);
		try {
			render(InputNumber, { label: 'Prix', locale: 'fr-FR', decimals: 2 });
			await page.getByRole('spinbutton', { name: 'Prix' }).click();
			await userEvent.keyboard('1234.5');

			expect(exec).toHaveBeenCalled();
			expect(field('Prix').value).toBe('1\u202f234,5');
		} finally {
			exec.mockRestore();
		}
	});

	it('does not type a separator that the field refuses', async () => {
		const exec = vi.spyOn(document, 'execCommand').mockReturnValue(false);
		try {
			render(InputNumber, { label: 'Qty', locale: 'en-US' });
			await page.getByRole('spinbutton', { name: 'Qty' }).click();
			await userEvent.keyboard('1.5');

			expect(exec).not.toHaveBeenCalled();
			expect(field('Qty').value).toBe('15');
		} finally {
			exec.mockRestore();
		}
	});
});

describe('InputNumber editing', () => {
	it('uses the locale set globally when it has no locale prop', async () => {
		setLocale('fr-FR');
		try {
			render(InputNumber, { label: 'Prix', value: 1234.5, decimals: 2 });

			expect(field('Prix').value).toBe('1\u202f234,50');
		} finally {
			setLocale(undefined);
		}
	});

	it('groups the digits while they are typed', async () => {
		render(InputNumber, { label: 'Qty', locale: 'en-US' });
		const input = page.getByRole('spinbutton', { name: 'Qty' });

		await input.click();
		await userEvent.keyboard('1234567');

		expect(field('Qty').value).toBe('1,234,567');
	});

	it('publishes the number without its grouping', async () => {
		render(InputNumber, { label: 'Qty', locale: 'en-US', name: 'qty' });
		await page.getByRole('spinbutton', { name: 'Qty' }).click();
		await userEvent.keyboard('12345');
		await userEvent.tab();

		const hidden = document.querySelector<HTMLInputElement>('input[name="qty"]');
		expect(hidden?.value).toBe('12345');
	});

	it('keeps the caret next to the digit being edited', async () => {
		render(InputNumber, { label: 'Qty', locale: 'en-US', value: 1234 });
		await page.getByRole('spinbutton', { name: 'Qty' }).click();
		field('Qty').setSelectionRange(1, 1);
		await userEvent.keyboard('9');

		expect(field('Qty').value).toBe('19,234');
		expect(field('Qty').selectionStart).toBe(2);
	});

	it('does not group while typing when grouping is turned off', async () => {
		render(InputNumber, { label: 'Qty', locale: 'en-US', formatOptions: { useGrouping: false } });
		await page.getByRole('spinbutton', { name: 'Qty' }).click();
		await userEvent.keyboard('12345');

		expect(field('Qty').value).toBe('12345');
	});

	it('shows the number with the given format options when blurred', async () => {
		render(InputNumber, {
			label: 'Price',
			locale: 'en-US',
			value: 1234.5,
			decimals: 2,
			formatOptions: { style: 'currency', currency: 'EUR' }
		});

		expect(field('Price').value).toBe('€1,234.50');
	});

	it('refuses the grouping character when it is typed', async () => {
		render(InputNumber, { label: 'Qty', locale: 'en-US' });
		await page.getByRole('spinbutton', { name: 'Qty' }).click();
		await userEvent.keyboard('12,3');

		expect(field('Qty').value).toBe('123');
	});

	it.each([
		['a plain number', '42', '42'],
		['text around a number', 'abc42', '42'],
		['a number with grouping', '1,234', '1,234'],
		['a negative number', '-7', '-7'],
		['letters', 'hello', '']
	])('pastes %s from the clipboard', async (_, copied, expected) => {
		render(InputNumber, { label: 'Qty' });

		await page.getByRole('spinbutton', { name: 'Qty' }).click();
		paste(field('Qty'), copied);

		expect(field('Qty').value).toBe(expected);
	});

	it.each([
		['another convention', '1.234,5', '1,234.5'],
		['a currency', '€ 12.50', '12.50'],
		['a unit and spaces', ' 7.5 kg ', '7.5']
	])('cleans a paste with %s', async (_, copied, expected) => {
		render(InputNumber, { label: 'Price', locale: 'en-US', decimals: 2 });
		await page.getByRole('spinbutton', { name: 'Price' }).click();
		paste(field('Price'), copied);

		expect(field('Price').value).toBe(expected);
	});

	it('keeps a pasted number after the field is left', async () => {
		render(InputNumber, { label: 'Price', locale: 'en-US', decimals: 2, name: 'price' });
		await page.getByRole('spinbutton', { name: 'Price' }).click();
		paste(field('Price'), '1.234,5');
		await userEvent.tab();

		expect(field('Price').value).toBe('1,234.50');
		const hidden = document.querySelector<HTMLInputElement>('input[name="price"]');
		expect(hidden?.value).toBe('1234.5');
	});

	it.each([
		['decimals the field does not keep', 'Qty', '1,234.5', '1,235'],
		['too many decimals', 'Price', '1.239', '1.24']
	])('rounds a paste with %s', async (_, name, copied, expected) => {
		render(InputNumber, { label: name, locale: 'en-US', decimals: name === 'Qty' ? 0 : 2 });
		await page.getByRole('spinbutton', { name }).click();
		paste(field(name), copied);

		expect(field(name).value).toBe(expected);
	});

	it('keeps what was typed when a paste is rejected', async () => {
		render(InputNumber, { label: 'Qty', value: 12 });
		await page.getByRole('spinbutton', { name: 'Qty' }).click();
		paste(field('Qty'), 'abc');

		expect(field('Qty').value).toBe('12');
	});

	it('publishes the number after an accepted paste', async () => {
		render(InputNumber, { label: 'Qty', name: 'qty' });
		await page.getByRole('spinbutton', { name: 'Qty' }).click();
		paste(field('Qty'), '58');
		await userEvent.tab();

		const hidden = document.querySelector<HTMLInputElement>('input[name="qty"]');
		expect(hidden?.value).toBe('58');
	});

	it('empties the value when the whole text is removed', async () => {
		render(InputNumber, { label: 'Qty', value: 15, name: 'qty' });

		await page.getByRole('spinbutton', { name: 'Qty' }).click();
		await userEvent.keyboard('{Control>}a{/Control}{Delete}');

		expect(field('Qty').value).toBe('');
		expect(document.querySelector<HTMLInputElement>('input[name="qty"]')?.value).toBe('');
	});

	it('refuses a dropped text that is not a number', async () => {
		render(InputNumber, { label: 'Qty', value: 4 });
		const input = field('Qty');

		input.value = '4 apples';
		input.dispatchEvent(new InputEvent('input', { inputType: 'insertFromDrop', bubbles: true }));

		expect(input.value).toBe('4');
	});

	it('refuses text composed by an input method', async () => {
		render(InputNumber, { label: 'Qty' });
		const input = field('Qty');
		input.focus();

		input.value = 'に';
		input.dispatchEvent(
			new InputEvent('input', { inputType: 'insertCompositionText', data: 'に', bubbles: true })
		);

		expect(input.value).toBe('');
	});

	it('undoes a typed digit', async () => {
		render(InputNumber, { label: 'Qty' });
		const input = page.getByRole('spinbutton', { name: 'Qty' });

		await userEvent.type(input, '12');
		await userEvent.keyboard('{Control>}z{/Control}');

		expect(field('Qty').value).not.toBe('12');
	});

	it('deletes with backspace and delete', async () => {
		render(InputNumber, { label: 'Qty', value: 123 });
		const input = page.getByRole('spinbutton', { name: 'Qty' });

		await input.click();
		await userEvent.keyboard('{End}{Backspace}');
		await expect.element(input).toHaveValue('12');
		await userEvent.keyboard('{Home}{Delete}');

		await expect.element(input).toHaveValue('2');
	});

	it('moves the caret by the typed character, not to the end', async () => {
		render(InputNumber, { label: 'Qty', value: 13 });
		const input = page.getByRole('spinbutton', { name: 'Qty' });

		await input.click();
		await userEvent.keyboard('{Home}{ArrowRight}2');

		expect(field('Qty').value).toBe('123');
		expect(field('Qty').selectionStart).toBe(2);
	});

	it('refuses a second minus sign and a minus after digits', async () => {
		render(InputNumber, { label: 'Qty' });
		const input = page.getByRole('spinbutton', { name: 'Qty' });

		await userEvent.type(input, '--5-');

		await expect.element(input).toHaveValue('-5');
	});

	it('accepts a comma as the decimal separator in an English locale', async () => {
		render(InputNumber, { label: 'Price', locale: 'en-US', step: 0.01 });
		const input = page.getByRole('spinbutton', { name: 'Price' });

		await userEvent.type(input, '3,5');

		await expect.element(input).toHaveValue('3.5');
	});
});

describe('InputNumber stepping and outside changes', () => {
	it('steps by one with the arrow keys when the step is any', async () => {
		render(InputNumber, { label: 'Qty', value: 5, step: 'any' });
		await page.getByRole('spinbutton', { name: 'Qty' }).click();

		await userEvent.keyboard('{ArrowUp}');
		expect(field('Qty').value).toBe('6');

		await userEvent.keyboard('{ArrowDown}{ArrowDown}');
		expect(field('Qty').value).toBe('4');
	});

	it('shows the stepped number without grouping when grouping is turned off', async () => {
		render(InputNumber, {
			label: 'Qty',
			locale: 'en-US',
			value: 1234,
			formatOptions: { useGrouping: false }
		});
		await page.getByRole('spinbutton', { name: 'Qty' }).click();

		await userEvent.keyboard('{ArrowUp}');

		expect(field('Qty').value).toBe('1235');
	});

	it('empties the field when the value is cleared from outside', async () => {
		const screen = await render(InputNumber, { label: 'Qty', value: 5 });

		await screen.rerender({ value: null });

		expect(field('Qty').value).toBe('');
	});

	it('refuses a paste that would make the whole text invalid', async () => {
		render(InputNumber, { label: 'Qty', locale: 'en-US', value: 12 });
		const input = field('Qty');
		input.focus();
		input.setSelectionRange(1, 1);

		paste(input, '-5');

		expect(input.value).toBe('12');
	});

	it('leaves alone an edit that is neither a typed character nor a paste', async () => {
		render(InputNumber, { label: 'Qty', value: 12 });
		const input = field('Qty');

		const accepted = input.dispatchEvent(
			new InputEvent('beforeinput', {
				inputType: 'insertReplacementText',
				data: '5',
				cancelable: true,
				bubbles: true
			})
		);

		expect(accepted).toBe(true);
		expect(input.value).toBe('12');
	});
});
