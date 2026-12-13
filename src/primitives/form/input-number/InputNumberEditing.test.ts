import { page, userEvent } from 'vitest/browser';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';

import '../../../styles/index.css';
import InputNumber from './InputNumber.svelte';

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

describe('InputNumber editing', () => {
	it.each([
		['a plain number', '42', '42'],
		['text around a number', 'abc42', ''],
		['a number with grouping', '1,234', ''],
		['a negative number', '-7', '-7'],
		['letters', 'hello', '']
	])('pastes %s from the clipboard', async (_, copied, expected) => {
		render(InputNumber, { label: 'Qty' });

		await page.getByRole('spinbutton', { name: 'Qty' }).click();
		paste(field('Qty'), copied);

		expect(field('Qty').value).toBe(expected);
	});

	it('keeps what was typed when a paste is rejected', async () => {
		render(InputNumber, { label: 'Qty', value: 12 });
		await page.getByRole('spinbutton', { name: 'Qty' }).click();
		paste(field('Qty'), 'abc');

		expect(field('Qty').value).toBe('12');
	});

	it('refuses a paste that gives too many decimals', async () => {
		render(InputNumber, { label: 'Price', decimals: 2 });
		await page.getByRole('spinbutton', { name: 'Price' }).click();
		paste(field('Price'), '1.234');

		expect(field('Price').value).toBe('');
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
