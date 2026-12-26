import { expect, userEvent, within } from 'storybook/test';
import InputNumber from '#lib/primitives/form/input-number/InputNumber.svelte';
import preview from '../../../../.storybook/preview';

const meta = preview.meta({
	title: 'Primitives/Form/InputNumber',
	component: InputNumber,
	args: { id: 'quantity', label: 'Quantity', placeholder: '0' }
});

export const Default = meta.story();

Default.test('interaction', async ({ canvasElement }) => {
	const input = within(canvasElement).getByRole('spinbutton', { name: 'Quantity' });
	await userEvent.type(input, '12');
	await expect(input).toHaveValue('12');
});

export const Currency = meta.story({
	args: { id: 'price', label: 'Price', suffix: '€', min: 0, step: 0.01, placeholder: '0.00' }
});

Currency.test('interaction', async ({ canvasElement }) => {
	const input = within(canvasElement).getByRole('spinbutton', { name: 'Price' });
	await userEvent.type(input, '19.9');
	await expect(input).toHaveValue('19.9');
	await expect(input).toHaveAccessibleDescription('€');
});

export const WithoutStepper = meta.story({
	name: 'Without stepper',
	args: { id: 'seats', label: 'Seats', stepper: false }
});

export const Stepper = meta.story({
	args: { id: 'qty', label: 'Quantity', value: 1, min: 0, max: 3 }
});

Stepper.test('interaction', async ({ canvasElement }) => {
	const canvas = within(canvasElement);
	await userEvent.click(canvas.getByRole('button', { name: 'Increase' }));
	await expect(canvas.getByRole('spinbutton')).toHaveValue('2');
});

export const FrenchFormat = meta.story({
	name: 'French format',
	args: { label: 'Prix', locale: 'fr-FR', decimals: 2, value: 1234.5 }
});

export const CurrencyFormat = meta.story({
	name: 'Currency format',
	args: {
		label: 'Budget',
		locale: 'en-US',
		decimals: 2,
		value: 1234.5,
		formatOptions: { style: 'currency', currency: 'USD' }
	}
});

export const WithoutGrouping = meta.story({
	name: 'Without grouping',
	args: { label: 'Year', value: 2026, formatOptions: { useGrouping: false } }
});

export const Unit = meta.story({ args: { id: 'weight', label: 'Weight', suffix: 'kg', min: 0 } });

export const Percentage = meta.story({
	args: { id: 'rate', label: 'Rate', suffix: '%', min: 0, max: 100 }
});

export const Required = meta.story({ args: { required: true, suffix: '€' } });

export const Disabled = meta.story({ args: { disabled: true, value: 40, suffix: '€' } });

export const Invalid = meta.story({ args: { 'aria-invalid': 'true', suffix: '€' } });

Invalid.test('interaction', async ({ canvasElement }) => {
	await expect(within(canvasElement).getByRole('spinbutton')).toBeInvalid();
});

export const WithSlider = meta.story({
	name: 'With slider',
	args: { id: 'volume', label: 'Volume', suffix: '%', slider: true, min: 0, max: 100, value: 40 }
});

WithSlider.test('interaction', async ({ canvasElement }) => {
	const canvas = within(canvasElement);
	await userEvent.click(canvas.getByRole('button', { name: 'Show slider' }));
	await expect(await canvas.findByRole('slider', { name: 'Volume value' })).toHaveValue('40');
});
