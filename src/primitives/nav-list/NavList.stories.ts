import { demo } from '#lib/testing/story/demo';
import { expect, userEvent, within } from 'storybook/test';
import { NavList } from '#lib/primitives/nav-list';
import preview from '../../../.storybook/preview';
import NavListShowcase from '#lib/primitives/nav-list/stories/NavListShowcase.svelte';
import NavListShowcaseSource from '#lib/primitives/nav-list/stories/NavListShowcase.svelte?raw';
import NavListUsage from '#lib/primitives/nav-list/stories/NavListUsage.svelte';
import NavListUsageSource from '#lib/primitives/nav-list/stories/NavListUsage.svelte?raw';
import NavListGroups from '#lib/primitives/nav-list/stories/NavListGroups.svelte';
import NavListGroupsSource from '#lib/primitives/nav-list/stories/NavListGroups.svelte?raw';
import NavListContent from '#lib/primitives/nav-list/stories/NavListContent.svelte';
import NavListContentSource from '#lib/primitives/nav-list/stories/NavListContent.svelte?raw';
import NavListStates from '#lib/primitives/nav-list/stories/NavListStates.svelte';
import NavListStatesSource from '#lib/primitives/nav-list/stories/NavListStates.svelte?raw';

const meta = preview.meta({
	title: 'Primitives/NavList',
	subcomponents: { 'NavList.Group': NavList.Group, 'NavList.Item': NavList.Item },
	component: NavList.Root
});

export const Showcase = meta.story({
	...demo(NavListShowcase, NavListShowcaseSource, { controls: { disable: true } })
});

export const Usage = meta.story({ ...demo(NavListUsage, NavListUsageSource) });

Usage.test('interaction', async ({ canvasElement }) => {
	const canvas = within(canvasElement);
	const notifications = canvas.getByRole('button', { name: /Notifications/ });

	await userEvent.click(notifications);

	await expect(notifications).toHaveTextContent('Off');
});

export const Groups = meta.story({ ...demo(NavListGroups, NavListGroupsSource) });

export const Content = meta.story({ ...demo(NavListContent, NavListContentSource) });

export const States = meta.story({ ...demo(NavListStates, NavListStatesSource) });
