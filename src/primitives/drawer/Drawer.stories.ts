import { demo } from '#lib/testing/story/demo';
import { expect, userEvent, within } from 'storybook/test';
import DrawerRoot from '#lib/primitives/drawer/DrawerRoot.svelte';
import preview from '../../../.storybook/preview';
import DrawerDefault from '#lib/primitives/drawer/stories/DrawerDefault.svelte';
import DrawerDefaultSource from '#lib/primitives/drawer/stories/DrawerDefault.svelte?raw';
import DrawerVariants from '#lib/primitives/drawer/stories/DrawerVariants.svelte';
import DrawerVariantsSource from '#lib/primitives/drawer/stories/DrawerVariants.svelte?raw';
import DrawerIcons from '#lib/primitives/drawer/stories/DrawerIcons.svelte';
import DrawerIconsSource from '#lib/primitives/drawer/stories/DrawerIcons.svelte?raw';

const meta = preview.meta({
	title: 'Primitives/Drawer',
	component: DrawerRoot,
	argTypes: {
		orientation: { control: 'inline-radio', options: ['left', 'right', 'top', 'bottom'] },
		open: { control: 'boolean' },
		disabled: { control: 'boolean' }
	}
});

export const Default = meta.story({ ...demo(DrawerDefault, DrawerDefaultSource) });

Default.test('interaction', async ({ canvasElement }) => {
	const canvas = within(canvasElement);
	await expect(canvas.getByText('Failed steps only')).not.toBeVisible();
	await userEvent.click(canvas.getByRole('button', { name: 'Filters' }));
	await expect(canvas.getByRole('checkbox', { name: 'Failed steps only' })).toBeVisible();
});

export const Disabled = meta.story({
	...demo(DrawerDefault, DrawerDefaultSource),
	args: { disabled: true }
});

Disabled.test('interaction', async ({ canvasElement }) => {
	const canvas = within(canvasElement);
	await expect(canvas.getByRole('button', { name: 'Filters' })).toBeDisabled();
});

export const Variants = meta.story({
	...demo(DrawerVariants, DrawerVariantsSource, { controls: { disable: true } })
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
