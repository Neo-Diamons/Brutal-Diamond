import { expect, within } from 'storybook/test';
import Slider from '#lib/primitives/form/slider/Slider.svelte';
import preview from '../../../../.storybook/preview';

const meta = preview.meta({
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

export const Default = meta.story();

Default.test('interaction', async ({ canvasElement }) => {
	await expect(within(canvasElement).getByRole('slider', { name: 'Volume' })).toHaveValue('50');
});

export const WithValue = meta.story({ name: 'With value', args: { showValue: true, value: 30 } });

export const Stepped = meta.story({
	args: { min: 0, max: 1, step: 0.1, value: 0.5, showValue: true }
});

export const Disabled = meta.story({ args: { disabled: true, value: 40, showValue: true } });

Disabled.test('interaction', async ({ canvasElement }) => {
	await expect(within(canvasElement).getByRole('slider')).toBeDisabled();
});

export const Invalid = meta.story({ args: { 'aria-invalid': 'true' } });

Invalid.test('interaction', async ({ canvasElement }) => {
	await expect(within(canvasElement).getByRole('slider')).toBeInvalid();
});
