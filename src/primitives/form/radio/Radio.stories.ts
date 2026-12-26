import { demo } from '#lib/testing/story/demo';
import { expect, userEvent, within } from 'storybook/test';
import RadioRoot from '#lib/primitives/form/radio/RadioRoot.svelte';
import preview from '../../../../.storybook/preview';
import RadioDefault from '#lib/primitives/form/radio/stories/RadioDefault.svelte';
import RadioDefaultSource from '#lib/primitives/form/radio/stories/RadioDefault.svelte?raw';
import RadioDisabled from '#lib/primitives/form/radio/stories/RadioDisabled.svelte';
import RadioDisabledSource from '#lib/primitives/form/radio/stories/RadioDisabled.svelte?raw';

const meta = preview.meta({
	title: 'Primitives/Form/Radio',
	component: RadioRoot,
	args: { label: 'Plan', name: 'plan', value: 'free' }
});

export const Default = meta.story({ ...demo(RadioDefault, RadioDefaultSource) });

Default.test('interaction', async ({ canvasElement }) => {
	const canvas = within(canvasElement);
	await userEvent.click(canvas.getByRole('radio', { name: 'Pro' }));
	await expect(canvas.getByRole('radio', { name: 'Pro' })).toBeChecked();
	await expect(canvas.getByRole('radio', { name: 'Free' })).not.toBeChecked();
});

export const Required = meta.story({
	...demo(RadioDefault, RadioDefaultSource),
	args: { required: true, value: undefined }
});

Required.test('interaction', async ({ canvasElement }) => {
	await expect(within(canvasElement).getByRole('radio', { name: 'Free' })).toBeRequired();
});

export const Disabled = meta.story({
	...demo(RadioDisabled, RadioDisabledSource),
	args: { disabled: true }
});

export const Invalid = meta.story({
	...demo(RadioDisabled, RadioDisabledSource),
	args: { 'aria-invalid': 'true', required: true, value: undefined }
});

Invalid.test('interaction', async ({ canvasElement }) => {
	await expect(within(canvasElement).getByRole('group', { name: /Plan/ })).toBeInvalid();
});
