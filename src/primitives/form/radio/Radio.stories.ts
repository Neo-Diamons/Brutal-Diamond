import { demo } from '#lib/testing/story/demo';
import { expect, userEvent, within } from 'storybook/test';
import { Radio } from '#lib/primitives/form/radio';
import preview from '../../../../.storybook/preview';
import RadioUsage from '#lib/primitives/form/radio/stories/RadioUsage.svelte';
import RadioUsageSource from '#lib/primitives/form/radio/stories/RadioUsage.svelte?raw';
import RadioShowcase from '#lib/primitives/form/radio/stories/RadioShowcase.svelte';
import RadioShowcaseSource from '#lib/primitives/form/radio/stories/RadioShowcase.svelte?raw';
import RadioStates from '#lib/primitives/form/radio/stories/RadioStates.svelte';
import RadioStatesSource from '#lib/primitives/form/radio/stories/RadioStates.svelte?raw';

const meta = preview.meta({
	title: 'Primitives/Form/Radio',
	subcomponents: { 'Radio.Item': Radio.Item },
	component: Radio.Root,
	args: { label: 'Plan', name: 'plan', value: 'free' }
});

export const Showcase = meta.story({
	...demo(RadioShowcase, RadioShowcaseSource, { controls: { disable: true } })
});

export const Usage = meta.story({ ...demo(RadioUsage, RadioUsageSource) });

Usage.test('interaction', async ({ canvasElement }) => {
	const canvas = within(canvasElement);
	await userEvent.click(canvas.getByRole('radio', { name: 'Pro' }));
	await expect(canvas.getByRole('radio', { name: 'Pro' })).toBeChecked();
	await expect(canvas.getByRole('radio', { name: 'Free' })).not.toBeChecked();
});

export const States = meta.story({ ...demo(RadioStates, RadioStatesSource) });

States.test('interaction', async ({ canvasElement }) => {
	const canvas = within(canvasElement);
	await expect(canvas.getByRole('group', { name: /Invalid plan/ })).toBeInvalid();
	await expect(canvas.getByRole('group', { name: /Disabled plan/ })).toBeDisabled();
});
