import { page, userEvent } from 'vitest/browser';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';

import '#lib/styles/index.css';
import { setLocale } from '#lib/utils/locale.svelte';
import InputNumber from '#lib/primitives/form/input-number/InputNumber.svelte';

/** Pastes text the way the browser does: a cancelable `beforeinput`, then the insertion and an `input` event. */
function paste(input: HTMLInputElement, text: string): void {
	const beforeInput = new InputEvent('beforeinput', {
		inputType: 'insertFromPaste',
		data: text,
		cancelable: true,
		bubbles: true
	});
	if (!input.dispatchEvent(beforeInput)) return;

	const start = input.selectionStart ?? input.value.length;
	const end = input.selectionEnd ?? start;
	input.setRangeText(text, start, end, 'end');
	input.dispatchEvent(
		new InputEvent('input', { inputType: 'insertFromPaste', data: text, bubbles: true })
	);
}

function field(name: string): HTMLInputElement {
	return page.getByRole('spinbutton', { name }).element() as HTMLInputElement;
}

describe('InputNumber grouping and paste edge cases', () => {
	it('groups with the narrow space and the comma of a French field', async () => {
		render(InputNumber, { label: 'Prix', locale: 'fr-FR', decimals: 2 });
		await page.getByRole('spinbutton', { name: 'Prix' }).click();
		await userEvent.keyboard('1234567.5');

		expect(field('Prix').value).toBe('1\u202f234\u202f567,5');
	});

	it('refuses a space typed in a French field', async () => {
		render(InputNumber, { label: 'Prix', locale: 'fr-FR' });
		await page.getByRole('spinbutton', { name: 'Prix' }).click();
		await userEvent.keyboard('1 2');

		expect(field('Prix').value).toBe('12');
	});

	it('regroups after a backspace and keeps the number', async () => {
		render(InputNumber, { label: 'Qty', locale: 'en-US', value: 1234 });
		await page.getByRole('spinbutton', { name: 'Qty' }).click();
		await userEvent.keyboard('{End}{Backspace}');

		expect(field('Qty').value).toBe('123');
	});

	it('deletes the digit before a group character', async () => {
		render(InputNumber, { label: 'Qty', locale: 'en-US', value: 1234 });
		await page.getByRole('spinbutton', { name: 'Qty' }).click();
		field('Qty').setSelectionRange(2, 2);
		await userEvent.keyboard('{Backspace}');

		expect(field('Qty').value).toBe('234');
	});

	it('deletes the digit after a group character with the delete key', async () => {
		render(InputNumber, { label: 'Qty', locale: 'en-US', value: 1234 });
		await page.getByRole('spinbutton', { name: 'Qty' }).click();
		field('Qty').setSelectionRange(1, 1);
		await userEvent.keyboard('{Delete}');

		expect(field('Qty').value).toBe('134');
	});

	it('empties the value when the grouped text is cleared', async () => {
		render(InputNumber, { label: 'Qty', locale: 'en-US', value: 12345, name: 'qty' });
		await page.getByRole('spinbutton', { name: 'Qty' }).click();
		await userEvent.keyboard('{Control>}a{/Control}{Backspace}');
		await userEvent.tab();

		expect(field('Qty').value).toBe('');
		expect(document.querySelector<HTMLInputElement>('input[name="qty"]')?.value).toBe('');
	});

	it('shows the stepped number grouped while editing', async () => {
		render(InputNumber, { label: 'Qty', locale: 'en-US', value: 999 });
		await page.getByRole('spinbutton', { name: 'Qty' }).click();
		await userEvent.keyboard('{ArrowUp}');

		expect(field('Qty').value).toBe('1,000');
	});

	it('reads a pasted number over a selection', async () => {
		render(InputNumber, { label: 'Qty', locale: 'en-US', value: 1234 });
		await page.getByRole('spinbutton', { name: 'Qty' }).click();
		field('Qty').setSelectionRange(0, 3);
		paste(field('Qty'), '99');

		expect(field('Qty').value).toBe('9,934');
	});

	it('puts the caret after a pasted number', async () => {
		render(InputNumber, { label: 'Qty', locale: 'en-US' });
		await page.getByRole('spinbutton', { name: 'Qty' }).click();
		paste(field('Qty'), '1234567');

		expect(field('Qty').value).toBe('1,234,567');
		expect(field('Qty').selectionStart).toBe(9);
	});

	it('drops the minus of a paste when negatives are refused', async () => {
		render(InputNumber, { label: 'Qty', locale: 'en-US', min: 0 });
		await page.getByRole('spinbutton', { name: 'Qty' }).click();
		paste(field('Qty'), '-12');

		expect(field('Qty').value).toBe('12');
	});

	it('keeps a negative paste when negatives are allowed', async () => {
		render(InputNumber, { label: 'Qty', locale: 'en-US' });
		await page.getByRole('spinbutton', { name: 'Qty' }).click();
		paste(field('Qty'), '-1,234');

		expect(field('Qty').value).toBe('-1,234');
	});

	it('clamps a pasted number to the bounds when left', async () => {
		render(InputNumber, { label: 'Qty', locale: 'en-US', max: 100 });
		await page.getByRole('spinbutton', { name: 'Qty' }).click();
		paste(field('Qty'), '5000');
		await userEvent.tab();

		expect(field('Qty').value).toBe('100');
	});

	it('refuses a paste made of no digit', async () => {
		render(InputNumber, { label: 'Qty', locale: 'en-US', value: 5 });
		await page.getByRole('spinbutton', { name: 'Qty' }).click();
		paste(field('Qty'), 'kg');

		expect(field('Qty').value).toBe('5');
	});

	it('reads a French paste in an English field', async () => {
		render(InputNumber, { label: 'Price', locale: 'en-US', decimals: 2 });
		await page.getByRole('spinbutton', { name: 'Price' }).click();
		paste(field('Price'), '1\u202f234,56');

		expect(field('Price').value).toBe('1,234.56');
	});

	it('pastes without grouping when it is turned off', async () => {
		render(InputNumber, { label: 'Qty', locale: 'en-US', formatOptions: { useGrouping: false } });
		await page.getByRole('spinbutton', { name: 'Qty' }).click();
		paste(field('Qty'), '1,234');

		expect(field('Qty').value).toBe('1234');
	});

	it('follows the global locale when it changes', async () => {
		setLocale('en-US');
		try {
			render(InputNumber, { label: 'Prix', value: 1234.5, decimals: 2 });
			expect(field('Prix').value).toBe('1,234.50');

			setLocale('de-DE');
			await expect.poll(() => field('Prix').value).toBe('1.234,50');
		} finally {
			setLocale(undefined);
		}
	});

	it('prefers its own locale to the global one', async () => {
		setLocale('de-DE');
		try {
			render(InputNumber, { label: 'Price', locale: 'en-US', value: 1234.5, decimals: 2 });

			expect(field('Price').value).toBe('1,234.50');
		} finally {
			setLocale(undefined);
		}
	});
});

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

describe('InputNumber input methods with grouping', () => {
	function compose(input: HTMLInputElement, text: string): void {
		input.value = text;
		input.dispatchEvent(
			new InputEvent('input', { inputType: 'insertCompositionText', data: text, bubbles: true })
		);
	}

	it('refuses composed text and keeps the grouped number', async () => {
		render(InputNumber, { label: 'Qty', locale: 'en-US', value: 1234 });
		await page.getByRole('spinbutton', { name: 'Qty' }).click();

		compose(field('Qty'), '1,234に');

		expect(field('Qty').value).toBe('1,234');
	});

	it('groups composed digits', async () => {
		render(InputNumber, { label: 'Qty', locale: 'en-US', name: 'qty' });
		await page.getByRole('spinbutton', { name: 'Qty' }).click();

		compose(field('Qty'), '12345');
		await userEvent.tab();

		expect(field('Qty').value).toBe('12,345');
		expect(document.querySelector<HTMLInputElement>('input[name="qty"]')?.value).toBe('12345');
	});

	it('leaves a keystroke that the page already cancelled alone', async () => {
		render(InputNumber, {
			label: 'Qty',
			locale: 'en-US',
			onbeforeinput: (e) => e.preventDefault()
		});
		await page.getByRole('spinbutton', { name: 'Qty' }).click();
		await userEvent.keyboard('12');

		expect(field('Qty').value).toBe('');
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
