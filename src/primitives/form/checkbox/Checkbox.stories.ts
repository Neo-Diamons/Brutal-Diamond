import { demo } from '#lib/testing/story/demo';
import { expect, userEvent, within } from 'storybook/test';
import Checkbox from '#lib/primitives/form/checkbox/Checkbox.svelte';
import preview from '../../../../.storybook/preview';
import CheckboxGroup from '#lib/primitives/form/checkbox/stories/CheckboxGroup.svelte';
import CheckboxGroupSource from '#lib/primitives/form/checkbox/stories/CheckboxGroup.svelte?raw';
import CheckboxShowcase from '#lib/primitives/form/checkbox/stories/CheckboxShowcase.svelte';
import CheckboxShowcaseSource from '#lib/primitives/form/checkbox/stories/CheckboxShowcase.svelte?raw';
import CheckboxStates from '#lib/primitives/form/checkbox/stories/CheckboxStates.svelte';
import CheckboxStatesSource from '#lib/primitives/form/checkbox/stories/CheckboxStates.svelte?raw';

const meta = preview.meta({
	title: 'Primitives/Form/Checkbox',
	component: Checkbox,
	args: { label: 'Accept the terms' },
	argTypes: {
		checked: { description: 'Whether the box is ticked. Bindable. Defaults to `false`.' }
	}
});

export const Showcase = meta.story({
	...demo(CheckboxShowcase, CheckboxShowcaseSource, { controls: { disable: true } })
});

export const Usage = meta.story();

Usage.test('interaction', async ({ canvasElement }) => {
	const box = within(canvasElement).getByRole('checkbox', { name: 'Accept the terms' });
	await userEvent.click(box);
	await expect(box).toBeChecked();
});

export const States = meta.story({ ...demo(CheckboxStates, CheckboxStatesSource) });

States.test('interaction', async ({ canvasElement }) => {
	const canvas = within(canvasElement);
	await expect(canvas.getByRole('checkbox', { name: 'Indeterminate' })).toBePartiallyChecked();
	await expect(canvas.getByRole('checkbox', { name: /Required/ })).toBeRequired();
	await expect(canvas.getByRole('checkbox', { name: 'Invalid' })).toBeInvalid();
	await expect(canvas.getByRole('checkbox', { name: 'Disabled and checked' })).toBeDisabled();
});

export const Group = meta.story({ ...demo(CheckboxGroup, CheckboxGroupSource) });

Group.test('interaction', async ({ canvasElement }) => {
	const canvas = within(canvasElement);
	const all = canvas.getByRole('checkbox', { name: 'All channels' });
	const email = canvas.getByRole('checkbox', { name: 'Email' });

	await expect(email).toBeChecked();
	await expect(all).toBePartiallyChecked();
	await userEvent.click(canvas.getByRole('checkbox', { name: 'SMS' }));
	await expect(all).toBeChecked();
	await userEvent.click(email);
	await expect(all).toBePartiallyChecked();
	await userEvent.click(all);
	await expect(all).toBeChecked();
});
