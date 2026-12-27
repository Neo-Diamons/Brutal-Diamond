import { demo } from '#lib/testing/story/demo';
import { expect, within } from 'storybook/test';
import Slider from '#lib/primitives/form/slider/Slider.svelte';
import preview from '../../../../.storybook/preview';
import SliderShowcase from '#lib/primitives/form/slider/stories/SliderShowcase.svelte';
import SliderShowcaseSource from '#lib/primitives/form/slider/stories/SliderShowcase.svelte?raw';
import SliderStates from '#lib/primitives/form/slider/stories/SliderStates.svelte';
import SliderStatesSource from '#lib/primitives/form/slider/stories/SliderStates.svelte?raw';
import SliderValues from '#lib/primitives/form/slider/stories/SliderValues.svelte';
import SliderValuesSource from '#lib/primitives/form/slider/stories/SliderValues.svelte?raw';

const meta = preview.meta({
	title: 'Primitives/Form/Slider',
	component: Slider,
	args: { label: 'Volume' },
	argTypes: {
		min: { control: 'number', description: 'Lowest value. Defaults to `0`.' },
		max: { control: 'number', description: 'Highest value. Defaults to `100`.' },
		step: { control: 'number', description: 'Gap between two values. Defaults to `1`.' },
		showValue: { control: 'boolean' },
		disabled: { control: 'boolean', description: 'Blocks changing the value. Defaults to `false`.' }
	}
});

export const Showcase = meta.story({
	...demo(SliderShowcase, SliderShowcaseSource, { controls: { disable: true } })
});

export const Usage = meta.story();

Usage.test('interaction', async ({ canvasElement }) => {
	await expect(within(canvasElement).getByRole('slider', { name: 'Volume' })).toHaveValue('50');
});

export const Values = meta.story({
	name: 'Values and steps',
	...demo(SliderValues, SliderValuesSource)
});

export const States = meta.story({ ...demo(SliderStates, SliderStatesSource) });

States.test('interaction', async ({ canvasElement }) => {
	const canvas = within(canvasElement);
	await expect(canvas.getByRole('slider', { name: 'Invalid' })).toBeInvalid();
	await expect(canvas.getByRole('slider', { name: 'Disabled' })).toBeDisabled();
});
