import { demo } from '#lib/testing/story/demo';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { Menu } from '#lib/primitives/menu';
import preview from '../../../.storybook/preview';
import MenuGroups from '#lib/primitives/menu/stories/MenuGroups.svelte';
import MenuGroupsSource from '#lib/primitives/menu/stories/MenuGroups.svelte?raw';
import MenuLabelsAndShortcuts from '#lib/primitives/menu/stories/MenuLabelsAndShortcuts.svelte';
import MenuLabelsAndShortcutsSource from '#lib/primitives/menu/stories/MenuLabelsAndShortcuts.svelte?raw';
import MenuToggleItems from '#lib/primitives/menu/stories/MenuToggleItems.svelte';
import MenuToggleItemsSource from '#lib/primitives/menu/stories/MenuToggleItems.svelte?raw';
import MenuSubMenus from '#lib/primitives/menu/stories/MenuSubMenus.svelte';
import MenuSubMenusSource from '#lib/primitives/menu/stories/MenuSubMenus.svelte?raw';
import MenuWideTrigger from '#lib/primitives/menu/stories/MenuWideTrigger.svelte';
import MenuWideTriggerSource from '#lib/primitives/menu/stories/MenuWideTrigger.svelte?raw';
import MenuCustomTrigger from '#lib/primitives/menu/stories/MenuCustomTrigger.svelte';
import MenuCustomTriggerSource from '#lib/primitives/menu/stories/MenuCustomTrigger.svelte?raw';
import MenuPlacements from '#lib/primitives/menu/stories/MenuPlacements.svelte';
import MenuPlacementsSource from '#lib/primitives/menu/stories/MenuPlacements.svelte?raw';
import MenuShowcase from '#lib/primitives/menu/stories/MenuShowcase.svelte';
import MenuShowcaseSource from '#lib/primitives/menu/stories/MenuShowcase.svelte?raw';
import MenuUsage from '#lib/primitives/menu/stories/MenuUsage.svelte';
import MenuUsageSource from '#lib/primitives/menu/stories/MenuUsage.svelte?raw';

const meta = preview.meta({
	title: 'Primitives/Menu',
	component: Menu.Root,
	subcomponents: {
		'Menu.Trigger': Menu.Trigger,
		'Menu.Content': Menu.Content,
		'Menu.Group': Menu.Group,
		'Menu.Label': Menu.Label,
		'Menu.Item': Menu.Item,
		'Menu.CheckboxItem': Menu.CheckboxItem,
		'Menu.RadioGroup': Menu.RadioGroup,
		'Menu.RadioItem': Menu.RadioItem,
		'Menu.Sub': Menu.Sub,
		'Menu.SubTrigger': Menu.SubTrigger,
		'Menu.SubContent': Menu.SubContent
	},
	args: { placement: 'bottom-start' },
	argTypes: {
		placement: {
			control: 'select',
			options: [
				'bottom-start',
				'bottom-end',
				'top-start',
				'top-end',
				'right-start',
				'right-end',
				'left-start',
				'left-end'
			]
		}
	}
});

export const Showcase = meta.story({
	...demo(MenuShowcase, MenuShowcaseSource, { controls: { disable: true } })
});

export const Usage = meta.story({ ...demo(MenuUsage, MenuUsageSource) });

Usage.test('interaction', async ({ canvasElement }) => {
	const canvas = within(canvasElement);
	await userEvent.click(canvas.getByRole('button', { name: 'Actions' }));
	await waitFor(() => expect(canvas.getByRole('menu')).toBeVisible());
});

export const Placements = meta.story({ ...demo(MenuPlacements, MenuPlacementsSource) });

export const Groups = meta.story({ ...demo(MenuGroups, MenuGroupsSource) });

export const LabelsAndShortcuts = meta.story({
	name: 'Labels and shortcuts',
	...demo(MenuLabelsAndShortcuts, MenuLabelsAndShortcutsSource)
});

export const ToggleItems = meta.story({
	name: 'Toggle items',
	...demo(MenuToggleItems, MenuToggleItemsSource)
});

ToggleItems.test('interaction', async ({ canvasElement }) => {
	const canvas = within(canvasElement);
	await userEvent.click(canvas.getByRole('button', { name: 'View' }));
	await waitFor(() => expect(canvas.getByRole('menuitemcheckbox', { name: 'Grid' })).toBeVisible());
});

export const SubMenus = meta.story({
	name: 'Sub-menus',
	...demo(MenuSubMenus, MenuSubMenusSource)
});

SubMenus.test('interaction', async ({ canvasElement }) => {
	const canvas = within(canvasElement);
	await userEvent.click(canvas.getByRole('button', { name: 'File' }));
	await userEvent.hover(await canvas.findByRole('menuitem', { name: 'Export' }));
	await waitFor(() => expect(canvas.getByRole('menu', { name: 'Export' })).toBeVisible());
});

export const WideTrigger = meta.story({
	name: 'Wide trigger',
	...demo(MenuWideTrigger, MenuWideTriggerSource)
});

export const CustomTrigger = meta.story({
	name: 'Custom trigger',
	...demo(MenuCustomTrigger, MenuCustomTriggerSource)
});

CustomTrigger.test('interaction', async ({ canvasElement }) => {
	const canvas = within(canvasElement);
	await userEvent.click(canvas.getByRole('button', { name: /Ada Lovelace/ }));
	await waitFor(() => expect(canvas.getByRole('menu')).toBeVisible());
});
