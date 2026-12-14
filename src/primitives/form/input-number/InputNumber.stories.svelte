<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { expect, userEvent, within } from 'storybook/test';

	import InputNumber from './InputNumber.svelte';

	const { Story } = defineMeta({
		title: 'Primitives/Form/InputNumber',
		component: InputNumber,
		args: { id: 'quantity', label: 'Quantity', placeholder: '0' }
	});
</script>

<Story
	name="Default"
	play={async ({ canvasElement }) => {
		const input = within(canvasElement).getByRole('spinbutton', { name: 'Quantity' });
		await userEvent.type(input, '12');
		await expect(input).toHaveValue('12');
	}}
/>

<Story
	name="Currency"
	args={{ id: 'price', label: 'Price', suffix: '€', min: 0, step: 0.01, placeholder: '0.00' }}
	play={async ({ canvasElement }) => {
		const input = within(canvasElement).getByRole('spinbutton', { name: 'Price' });
		await userEvent.type(input, '19.9');
		await expect(input).toHaveValue('19.9');
		await expect(input).toHaveAccessibleDescription('€');
	}}
/>

<Story name="Without stepper" args={{ id: 'seats', label: 'Seats', stepper: false }} />

<Story
	name="Stepper"
	args={{ id: 'qty', label: 'Quantity', value: 1, min: 0, max: 3 }}
	play={async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await userEvent.click(canvas.getByRole('button', { name: 'Increase' }));
		await expect(canvas.getByRole('spinbutton')).toHaveValue('2');
	}}
/>

<Story name="French format" args={{ label: 'Prix', locale: 'fr-FR', decimals: 2, value: 1234.5 }} />

<Story
	name="Currency format"
	args={{
		label: 'Budget',
		locale: 'en-US',
		decimals: 2,
		value: 1234.5,
		formatOptions: { style: 'currency', currency: 'USD' }
	}}
/>

<Story
	name="Without grouping"
	args={{ label: 'Year', value: 2026, formatOptions: { useGrouping: false } }}
/>

<Story name="Unit" args={{ id: 'weight', label: 'Weight', suffix: 'kg', min: 0 }} />

<Story name="Percentage" args={{ id: 'rate', label: 'Rate', suffix: '%', min: 0, max: 100 }} />

<Story name="Required" args={{ required: true, suffix: '€' }} />

<Story name="Disabled" args={{ disabled: true, value: 40, suffix: '€' }} />

<Story
	name="Invalid"
	args={{ 'aria-invalid': 'true', suffix: '€' }}
	play={async ({ canvasElement }) => {
		await expect(within(canvasElement).getByRole('spinbutton')).toBeInvalid();
	}}
/>

<Story
	name="With slider"
	args={{ id: 'volume', label: 'Volume', suffix: '%', slider: true, min: 0, max: 100, value: 40 }}
	play={async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await userEvent.click(canvas.getByRole('button', { name: 'Show slider' }));
		await expect(await canvas.findByRole('slider', { name: 'Volume value' })).toHaveValue('40');
	}}
/>
