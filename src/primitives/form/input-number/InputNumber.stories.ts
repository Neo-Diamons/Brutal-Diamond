import { demo } from '#lib/testing/story/demo';
import { expect, userEvent, within } from 'storybook/test';
import InputNumber from '#lib/primitives/form/input-number/InputNumber.svelte';
import preview from '../../../../.storybook/preview';
import InputNumberFormats from '#lib/primitives/form/input-number/stories/InputNumberFormats.svelte';
import InputNumberFormatsSource from '#lib/primitives/form/input-number/stories/InputNumberFormats.svelte?raw';
import InputNumberShowcase from '#lib/primitives/form/input-number/stories/InputNumberShowcase.svelte';
import InputNumberShowcaseSource from '#lib/primitives/form/input-number/stories/InputNumberShowcase.svelte?raw';
import InputNumberStates from '#lib/primitives/form/input-number/stories/InputNumberStates.svelte';
import InputNumberStatesSource from '#lib/primitives/form/input-number/stories/InputNumberStates.svelte?raw';
import InputNumberSuffixes from '#lib/primitives/form/input-number/stories/InputNumberSuffixes.svelte';
import InputNumberSuffixesSource from '#lib/primitives/form/input-number/stories/InputNumberSuffixes.svelte?raw';

const meta = preview.meta({
	title: 'Primitives/Form/InputNumber',
	component: InputNumber,
	args: { id: 'quantity', label: 'Quantity', placeholder: '0' },
	argTypes: {
		id: { description: 'Id of the field, which ties the label to it. Generated when left out.' },
		placeholder: { description: 'Hint shown while the field is empty.' }
	}
});

export const Showcase = meta.story({
	...demo(InputNumberShowcase, InputNumberShowcaseSource, { controls: { disable: true } })
});

export const Usage = meta.story();

Usage.test('interaction', async ({ canvasElement }) => {
	const input = within(canvasElement).getByRole('spinbutton', { name: 'Quantity' });
	await userEvent.type(input, '12');
	await expect(input).toHaveValue('12');
});

export const Formats = meta.story({ ...demo(InputNumberFormats, InputNumberFormatsSource) });

export const Suffixes = meta.story({ ...demo(InputNumberSuffixes, InputNumberSuffixesSource) });

Suffixes.test('interaction', async ({ canvasElement }) => {
	const input = within(canvasElement).getByRole('spinbutton', { name: 'Price' });
	await userEvent.type(input, '19.9');
	await expect(input).toHaveValue('19.9');
	await expect(input).toHaveAccessibleDescription('€');
});

export const Stepper = meta.story({
	args: { id: 'qty', label: 'Quantity', value: 1, min: 0, max: 3 }
});

Stepper.test('interaction', async ({ canvasElement }) => {
	const canvas = within(canvasElement);
	await userEvent.click(canvas.getByRole('button', { name: 'Increase' }));
	await expect(canvas.getByRole('spinbutton')).toHaveValue('2');
});

export const WithoutStepper = meta.story({
	name: 'Without stepper',
	args: { id: 'seats', label: 'Seats', stepper: false }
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

export const States = meta.story({ ...demo(InputNumberStates, InputNumberStatesSource) });

States.test('interaction', async ({ canvasElement }) => {
	const canvas = within(canvasElement);
	await expect(canvas.getByRole('spinbutton', { name: 'Invalid' })).toBeInvalid();
	await expect(canvas.getByRole('spinbutton', { name: 'Disabled' })).toBeDisabled();
});
