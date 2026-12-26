import { demo } from '#lib/testing/story/demo';
import { expect, userEvent, within } from 'storybook/test';
import Checkbox from '#lib/primitives/form/checkbox/Checkbox.svelte';
import preview from '../../../../.storybook/preview';
import CheckboxGroup from '#lib/primitives/form/checkbox/stories/CheckboxGroup.svelte';
import CheckboxGroupSource from '#lib/primitives/form/checkbox/stories/CheckboxGroup.svelte?raw';
import CheckboxDisabled from '#lib/primitives/form/checkbox/stories/CheckboxDisabled.svelte';
import CheckboxDisabledSource from '#lib/primitives/form/checkbox/stories/CheckboxDisabled.svelte?raw';

const meta = preview.meta({
	title: 'Primitives/Form/Checkbox',
	component: Checkbox,
	args: { label: 'Accept the terms' }
});

export const Default = meta.story();

Default.test('interaction', async ({ canvasElement }) => {
	const box = within(canvasElement).getByRole('checkbox', { name: 'Accept the terms' });
	await userEvent.click(box);
	await expect(box).toBeChecked();
});

export const Checked = meta.story({ args: { checked: true } });

export const Indeterminate = meta.story({ args: { indeterminate: true } });

Indeterminate.test('interaction', async ({ canvasElement }) => {
	const box = within(canvasElement).getByRole('checkbox', { name: 'Accept the terms' });
	await expect(box).toBePartiallyChecked();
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

export const Required = meta.story({ args: { required: true } });

Required.test('interaction', async ({ canvasElement }) => {
	await expect(within(canvasElement).getByRole('checkbox', { name: /Accept/ })).toBeRequired();
});

export const Disabled = meta.story({ ...demo(CheckboxDisabled, CheckboxDisabledSource) });

Disabled.test('interaction', async ({ canvasElement }) => {
	const canvas = within(canvasElement);
	await expect(canvas.getByRole('checkbox', { name: 'Unchecked' })).toBeDisabled();
	await expect(canvas.getByRole('checkbox', { name: 'Checked' })).toBeChecked();
	await expect(canvas.getByRole('checkbox', { name: 'Indeterminate' })).toBePartiallyChecked();
});

export const Invalid = meta.story({ args: { 'aria-invalid': 'true', required: true } });

Invalid.test('interaction', async ({ canvasElement }) => {
	await expect(within(canvasElement).getByRole('checkbox')).toBeInvalid();
});
