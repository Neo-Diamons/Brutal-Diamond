import { demo } from '#lib/testing/story/demo';
import { expect, userEvent, within } from 'storybook/test';
import Switch from '#lib/primitives/form/switch/Switch.svelte';
import preview from '../../../../.storybook/preview';
import SwitchDisabled from '#lib/primitives/form/switch/stories/SwitchDisabled.svelte';
import SwitchDisabledSource from '#lib/primitives/form/switch/stories/SwitchDisabled.svelte?raw';

const meta = preview.meta({
	title: 'Primitives/Form/Switch',
	component: Switch,
	args: { label: 'Notifications' }
});

export const Default = meta.story();

Default.test('interaction', async ({ canvasElement }) => {
	const toggle = within(canvasElement).getByRole('switch', { name: 'Notifications' });
	await userEvent.click(toggle);
	await expect(toggle).toBeChecked();
});

export const On = meta.story({ args: { checked: true } });

export const Required = meta.story({ args: { required: true } });

Required.test('interaction', async ({ canvasElement }) => {
	await expect(within(canvasElement).getByRole('switch', { name: /Notifications/ })).toBeRequired();
});

export const Disabled = meta.story({ ...demo(SwitchDisabled, SwitchDisabledSource) });

Disabled.test('interaction', async ({ canvasElement }) => {
	const canvas = within(canvasElement);
	await expect(canvas.getByRole('switch', { name: 'Off' })).toBeDisabled();
	await expect(canvas.getByRole('switch', { name: 'On' })).toBeChecked();
});

export const Invalid = meta.story({ args: { 'aria-invalid': 'true', required: true } });

Invalid.test('interaction', async ({ canvasElement }) => {
	await expect(within(canvasElement).getByRole('switch')).toBeInvalid();
});
