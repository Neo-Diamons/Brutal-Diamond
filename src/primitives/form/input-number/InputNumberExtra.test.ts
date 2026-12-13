import { page, userEvent } from 'vitest/browser';
import { afterEach, describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';

import '../../../styles/index.css';
import { MODES, THEMES, setMode, setTheme } from '../../../styles/theming/theme';
import InputNumber from './InputNumber.svelte';
import FieldHarness from './InputNumberFieldHarness.test.svelte';

afterEach(async () => {
	document.documentElement.removeAttribute('dir');
	await setMode('light');
	await setTheme('base');
});

const box = (element: Element) => element.getBoundingClientRect();

describe('InputNumber in a Field', () => {
	it('is labelled, described and flagged by the field', async () => {
		render(FieldHarness, {
			label: 'Price',
			description: 'Tax included',
			error: 'Too low',
			required: true
		});
		const input = page.getByRole('spinbutton', { name: /Price/ });

		await expect.element(input).toBeRequired();
		await expect.element(input).toBeInvalid();
		await expect.element(input).toHaveAccessibleDescription(/Too low.*€/);
	});

	it('shows the description and the suffix together', async () => {
		render(FieldHarness, { label: 'Price', description: 'Tax included' });

		await expect
			.element(page.getByRole('spinbutton', { name: 'Price' }))
			.toHaveAccessibleDescription('Tax included €');
	});

	it('publishes the typed number to the bound value', async () => {
		render(FieldHarness, { label: 'Price' });

		await userEvent.type(page.getByRole('spinbutton', { name: 'Price' }), '42');

		await expect.element(page.getByRole('status')).toHaveTextContent('42');
	});
});

describe.each(THEMES.flatMap((theme) => MODES.map((mode) => [theme, mode] as const)))(
	'InputNumber layout in %s %s',
	(theme, mode) => {
		it('covers the right, top and bottom border with the arrow column', async () => {
			await setTheme(theme);
			await setMode(mode);
			render(InputNumber, { label: 'Qty', suffix: 'kg' });
			const input = box(page.getByRole('spinbutton', { name: 'Qty' }).element());
			const column = box(page.getByRole('button', { name: 'Increase' }).element().parentElement!);

			expect(column.right).toBeCloseTo(input.right, 1);
			expect(column.top).toBeCloseTo(input.top, 1);
			expect(column.bottom).toBeCloseTo(input.bottom, 1);
		});

		it('splits the column between two buttons that fill its inside', async () => {
			await setTheme(theme);
			await setMode(mode);
			render(InputNumber, { label: 'Qty' });
			const up = box(page.getByRole('button', { name: 'Increase' }).element());
			const down = box(page.getByRole('button', { name: 'Decrease' }).element());
			const column = box(page.getByRole('button', { name: 'Increase' }).element().parentElement!);

			expect(up.width).toBeCloseTo(down.width, 1);
			expect(up.bottom).toBeCloseTo(down.top, 1);
			expect(up.left).toBeGreaterThanOrEqual(column.left);
			expect(down.right).toBeLessThanOrEqual(column.right);
			expect(down.bottom - up.top).toBeGreaterThan(column.height - 12);
		});

		it('centres the arrow in its button', async () => {
			await setTheme(theme);
			await setMode(mode);
			render(InputNumber, { label: 'Qty' });
			const button = page.getByRole('button', { name: 'Increase' }).element();
			const glyph = box(button.querySelector('svg')!);
			const area = box(button);

			expect(glyph.left + glyph.width / 2).toBeCloseTo(area.left + area.width / 2, 0);
			expect(glyph.top + glyph.height / 2).toBeCloseTo(area.top + area.height / 2, 0);
		});
	}
);

describe('InputNumber right to left', () => {
	it('puts the arrows and the suffix at the start edge and keeps the number clear of them', async () => {
		document.documentElement.setAttribute('dir', 'rtl');
		render(InputNumber, { label: 'Qty', suffix: 'kg' });
		const input = box(page.getByRole('spinbutton', { name: 'Qty' }).element());
		const column = box(page.getByRole('button', { name: 'Increase' }).element().parentElement!);
		const suffix = box(page.getByText('kg').element());

		expect(column.left).toBeCloseTo(input.left, 1);
		expect(suffix.left).toBeGreaterThanOrEqual(column.right);
	});
});

describe('InputNumber edge cases', () => {
	it('keeps a large number readable without an exponent', async () => {
		render(InputNumber, { label: 'Qty', value: 12345678901, locale: 'en-US' });

		await expect
			.element(page.getByRole('spinbutton', { name: 'Qty' }))
			.toHaveValue('12,345,678,901');
	});

	it('follows a value set from outside while the field is being edited', async () => {
		const view = await render(InputNumber, { label: 'Qty', value: 1 });
		const input = page.getByRole('spinbutton', { name: 'Qty' });
		await input.click();

		await view.rerender({ value: 7 });

		await expect.element(input).toHaveValue('7');
	});

	it('reformats when the locale changes', async () => {
		const view = await render(InputNumber, {
			label: 'Qty',
			value: 1234.5,
			step: 0.1,
			locale: 'en-US'
		});
		const input = page.getByRole('spinbutton', { name: 'Qty' });
		await expect.element(input).toHaveValue('1,234.5');

		await view.rerender({ locale: 'fr-FR' });

		await expect
			.poll(() => (input.element() as HTMLInputElement).value.replace(/\s/gu, ''))
			.toBe('1234,5');
	});

	it('keeps a lone minus sign while typing and clears it on blur', async () => {
		render(InputNumber, { label: 'Qty' });
		const input = page.getByRole('spinbutton', { name: 'Qty' });

		await userEvent.type(input, '-');
		await expect.element(input).toHaveValue('-');
		await userEvent.tab();

		await expect.element(input).toHaveValue('');
	});

	it('ignores the arrow keys when read-only', async () => {
		render(InputNumber, { label: 'Qty', value: 3, readonly: true });
		const input = page.getByRole('spinbutton', { name: 'Qty' });

		await input.click();
		await userEvent.keyboard('{ArrowUp}');

		await expect.element(input).toHaveValue('3');
	});

	it('does not step past its bounds with the keyboard', async () => {
		render(InputNumber, { label: 'Qty', value: 10, max: 10 });
		const input = page.getByRole('spinbutton', { name: 'Qty' });

		await input.click();
		await userEvent.keyboard('{ArrowUp}');

		await expect.element(input).toHaveValue('10');
	});

	it('replaces the selected text when typing over it', async () => {
		render(InputNumber, { label: 'Qty', value: 123 });
		const input = page.getByRole('spinbutton', { name: 'Qty' });

		await input.click();
		await userEvent.keyboard('{Control>}a{/Control}9');

		await expect.element(input).toHaveValue('9');
	});
});
