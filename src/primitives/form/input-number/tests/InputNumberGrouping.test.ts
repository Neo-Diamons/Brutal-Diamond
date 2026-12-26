import { page, userEvent } from 'vitest/browser';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import '#lib/styles/index.css';
import { setLocale } from '#lib/utils/i18n/locale.svelte';
import InputNumber from '#lib/primitives/form/input-number/InputNumber.svelte';
import { paste, field } from './helpers';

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
