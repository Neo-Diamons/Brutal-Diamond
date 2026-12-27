import { demo } from '#lib/testing/story/demo';
import { expect, userEvent, within } from 'storybook/test';
import Switch from '#lib/primitives/form/switch/Switch.svelte';
import preview from '../../../../.storybook/preview';
import SwitchShowcase from '#lib/primitives/form/switch/stories/SwitchShowcase.svelte';
import SwitchShowcaseSource from '#lib/primitives/form/switch/stories/SwitchShowcase.svelte?raw';
import SwitchStates from '#lib/primitives/form/switch/stories/SwitchStates.svelte';
import SwitchStatesSource from '#lib/primitives/form/switch/stories/SwitchStates.svelte?raw';

const meta = preview.meta({
	title: 'Primitives/Form/Switch',
	component: Switch,
	args: { label: 'Notifications' },
	argTypes: { checked: { description: 'Whether the switch is on. Bindable. Defaults to `false`.' } }
});

export const Showcase = meta.story({
	...demo(SwitchShowcase, SwitchShowcaseSource, { controls: { disable: true } })
});

export const Usage = meta.story();

Usage.test('interaction', async ({ canvasElement }) => {
	const toggle = within(canvasElement).getByRole('switch', { name: 'Notifications' });
	await userEvent.click(toggle);
	await expect(toggle).toBeChecked();
});

export const States = meta.story({ ...demo(SwitchStates, SwitchStatesSource) });

States.test('interaction', async ({ canvasElement }) => {
	const canvas = within(canvasElement);
	await expect(canvas.getByRole('switch', { name: /Required/ })).toBeRequired();
	await expect(canvas.getByRole('switch', { name: 'Invalid' })).toBeInvalid();
	await expect(canvas.getByRole('switch', { name: 'Disabled and on' })).toBeChecked();
});
