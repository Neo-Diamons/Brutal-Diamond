import { demo } from '#lib/testing/story/demo';
import { expect, userEvent, within } from 'storybook/test';
import { Drawer } from '#lib/primitives/drawer';
import preview from '../../../.storybook/preview';
import DrawerUsage from '#lib/primitives/drawer/stories/DrawerUsage.svelte';
import DrawerUsageSource from '#lib/primitives/drawer/stories/DrawerUsage.svelte?raw';
import DrawerIcons from '#lib/primitives/drawer/stories/DrawerIcons.svelte';
import DrawerIconsSource from '#lib/primitives/drawer/stories/DrawerIcons.svelte?raw';
import DrawerOrientations from '#lib/primitives/drawer/stories/DrawerOrientations.svelte';
import DrawerOrientationsSource from '#lib/primitives/drawer/stories/DrawerOrientations.svelte?raw';
import DrawerShowcase from '#lib/primitives/drawer/stories/DrawerShowcase.svelte';
import DrawerShowcaseSource from '#lib/primitives/drawer/stories/DrawerShowcase.svelte?raw';
import DrawerTriggers from '#lib/primitives/drawer/stories/DrawerTriggers.svelte';
import DrawerTriggersSource from '#lib/primitives/drawer/stories/DrawerTriggers.svelte?raw';

const meta = preview.meta({
	title: 'Primitives/Drawer',
	subcomponents: { 'Drawer.Trigger': Drawer.Trigger, 'Drawer.Content': Drawer.Content },
	component: Drawer.Root,
	argTypes: {
		orientation: { control: 'inline-radio', options: ['left', 'right', 'top', 'bottom'] },
		open: { control: 'boolean' },
		disabled: { control: 'boolean' }
	}
});

export const Showcase = meta.story({
	...demo(DrawerShowcase, DrawerShowcaseSource, { controls: { disable: true } })
});

export const Usage = meta.story({ ...demo(DrawerUsage, DrawerUsageSource) });

Usage.test('interaction', async ({ canvasElement }) => {
	const canvas = within(canvasElement);
	await expect(canvas.getByText('Failed steps only')).not.toBeVisible();
	await userEvent.click(canvas.getByRole('button', { name: 'Filters' }));
	await expect(canvas.getByRole('checkbox', { name: 'Failed steps only' })).toBeVisible();
});

export const Orientations = meta.story({ ...demo(DrawerOrientations, DrawerOrientationsSource) });

export const Triggers = meta.story({
	name: 'Trigger variants',
	...demo(DrawerTriggers, DrawerTriggersSource, { controls: { disable: true } })
});

export const Disabled = meta.story({
	...demo(DrawerUsage, DrawerUsageSource),
	args: { disabled: true }
});

Disabled.test('interaction', async ({ canvasElement }) => {
	const canvas = within(canvasElement);
	await expect(canvas.getByRole('button', { name: 'Filters' })).toBeDisabled();
});

export const Icons = meta.story({
	...demo(DrawerIcons, DrawerIconsSource, { controls: { disable: true } })
});

Icons.test('interaction', async ({ canvasElement }) => {
	const canvas = within(canvasElement);
	const trigger = canvas.getByRole('button', { name: 'No chevron' });
	await expect(trigger).toBeVisible();
	await expect(trigger.querySelector('.chevron')).toBeNull();
});
