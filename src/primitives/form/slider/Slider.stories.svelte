<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { expect, within } from 'storybook/test';

	import Slider from './Slider.svelte';

	const { Story } = defineMeta({
		title: 'Primitives/Form/Slider',
		component: Slider,
		args: { label: 'Volume' },
		argTypes: {
			min: { control: 'number' },
			max: { control: 'number' },
			step: { control: 'number' },
			showValue: { control: 'boolean' },
			disabled: { control: 'boolean' }
		}
	});
</script>

<Story
	name="Default"
	play={async ({ canvasElement }) => {
		await expect(within(canvasElement).getByRole('slider', { name: 'Volume' })).toHaveValue('50');
	}}
/>

<Story name="With value" args={{ showValue: true, value: 30 }} />

<Story name="Stepped" args={{ min: 0, max: 1, step: 0.1, value: 0.5, showValue: true }} />

<Story
	name="Disabled"
	args={{ disabled: true, value: 40, showValue: true }}
	play={async ({ canvasElement }) => {
		await expect(within(canvasElement).getByRole('slider')).toBeDisabled();
	}}
/>

<Story
	name="Invalid"
	args={{ 'aria-invalid': 'true' }}
	play={async ({ canvasElement }) => {
		await expect(within(canvasElement).getByRole('slider')).toBeInvalid();
	}}
/>
