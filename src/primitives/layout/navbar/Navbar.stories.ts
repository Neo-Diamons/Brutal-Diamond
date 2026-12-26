import { demo } from '#lib/testing/story/demo';
import { expect, userEvent, within } from 'storybook/test';
import { Navbar } from '#lib/primitives/layout/navbar/index';
import preview from '../../../../.storybook/preview';
import NavbarDefault from '#lib/primitives/layout/navbar/stories/NavbarDefault.svelte';
import NavbarDefaultSource from '#lib/primitives/layout/navbar/stories/NavbarDefault.svelte?raw';
import NavbarDisabledItem from '#lib/primitives/layout/navbar/stories/NavbarDisabledItem.svelte';
import NavbarDisabledItemSource from '#lib/primitives/layout/navbar/stories/NavbarDisabledItem.svelte?raw';
import NavbarIconsOnly from '#lib/primitives/layout/navbar/stories/NavbarIconsOnly.svelte';
import NavbarIconsOnlySource from '#lib/primitives/layout/navbar/stories/NavbarIconsOnly.svelte?raw';
import NavbarLabelsOnly from '#lib/primitives/layout/navbar/stories/NavbarLabelsOnly.svelte';
import NavbarLabelsOnlySource from '#lib/primitives/layout/navbar/stories/NavbarLabelsOnly.svelte?raw';

const meta = preview.meta({
	title: 'Primitives/Layout/Navbar',
	component: Navbar.Root,
	parameters: { layout: 'fullscreen' },
	globals: { viewport: { value: 'phone', isRotated: false } },
	argTypes: { fixed: { control: 'boolean' } },
	args: { label: 'Main', fixed: false }
});

export const Default = meta.story({ ...demo(NavbarDefault, NavbarDefaultSource) });

Default.test('interaction', async ({ canvasElement }) => {
	const canvas = within(canvasElement);
	const home = canvas.getByRole('link', { name: 'Home' });
	const search = canvas.getByRole('link', { name: 'Search' });
	await expect(home).toHaveAttribute('aria-current', 'page');
	await expect(search).not.toHaveAttribute('aria-current');
	await userEvent.click(search);
	await expect(search).toHaveAttribute('aria-current', 'page');
	await expect(home).not.toHaveAttribute('aria-current');
});

export const DisabledItem = meta.story({
	name: 'Disabled item',
	...demo(NavbarDisabledItem, NavbarDisabledItemSource)
});

export const IconsOnly = meta.story({
	name: 'Icons only',
	...demo(NavbarIconsOnly, NavbarIconsOnlySource)
});

IconsOnly.test('interaction', async ({ canvasElement }) => {
	const canvas = within(canvasElement);
	await expect(canvas.getByRole('link', { name: 'Home' })).toHaveAttribute('aria-current', 'page');
	await expect(canvas.getByRole('link', { name: 'Search' })).toBeVisible();
});

export const LabelsOnly = meta.story({
	name: 'Labels only',
	...demo(NavbarLabelsOnly, NavbarLabelsOnlySource)
});
