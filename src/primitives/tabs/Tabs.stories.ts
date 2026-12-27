import { demo } from '#lib/testing/story/demo';
import { expect, userEvent, within } from 'storybook/test';
import { deviceActions } from '#lib/testing/story/devices';
import { Tabs } from '#lib/primitives/tabs';
import preview from '../../../.storybook/preview';
import TabsVertical from '#lib/primitives/tabs/stories/TabsVertical.svelte';
import TabsVerticalSource from '#lib/primitives/tabs/stories/TabsVertical.svelte?raw';
import TabsDisabledTab from '#lib/primitives/tabs/stories/TabsDisabledTab.svelte';
import TabsDisabledTabSource from '#lib/primitives/tabs/stories/TabsDisabledTab.svelte?raw';
import TabsPanelWithoutCard from '#lib/primitives/tabs/stories/TabsPanelWithoutCard.svelte';
import TabsPanelWithoutCardSource from '#lib/primitives/tabs/stories/TabsPanelWithoutCard.svelte?raw';
import TabsShowcase from '#lib/primitives/tabs/stories/TabsShowcase.svelte';
import TabsShowcaseSource from '#lib/primitives/tabs/stories/TabsShowcase.svelte?raw';
import TabsUsage from '#lib/primitives/tabs/stories/TabsUsage.svelte';
import TabsUsageSource from '#lib/primitives/tabs/stories/TabsUsage.svelte?raw';
import TabsVariants from '#lib/primitives/tabs/stories/TabsVariants.svelte';
import TabsVariantsSource from '#lib/primitives/tabs/stories/TabsVariants.svelte?raw';

const switchTab = async ({ canvasElement }: { canvasElement: HTMLElement }) => {
	const canvas = within(canvasElement);
	const projects = canvas.getByRole('tab', { name: 'Projects' });

	await userEvent.click(projects);
	await expect(projects).toHaveAttribute('aria-selected', 'true');
	await expect(canvas.getByRole('tabpanel')).toHaveTextContent('Your projects');
};

const meta = preview.meta({
	title: 'Primitives/Tabs',
	subcomponents: { 'Tabs.List': Tabs.List, 'Tabs.Tab': Tabs.Tab, 'Tabs.Panel': Tabs.Panel },
	component: Tabs.Root,
	argTypes: {
		orientation: { control: 'inline-radio', options: ['horizontal', 'vertical'] },
		variant: { control: 'select', options: ['primary', 'secondary'] }
	}
});

export const Showcase = meta.story({
	...demo(TabsShowcase, TabsShowcaseSource, { controls: { disable: true } })
});

export const Usage = meta.story({ ...demo(TabsUsage, TabsUsageSource) });

Usage.test('interaction', switchTab);

export const Variants = meta.story({ ...demo(TabsVariants, TabsVariantsSource) });

export const Vertical = meta.story({
	...demo(TabsVertical, TabsVerticalSource, {
		docs: { canvas: { additionalActions: deviceActions('30rem') } }
	}),
	args: { orientation: 'vertical' }
});

Vertical.test('interaction', switchTab);

export const DisabledTab = meta.story({
	name: 'Disabled tab',
	...demo(TabsDisabledTab, TabsDisabledTabSource)
});

export const PanelWithoutCard = meta.story({
	name: 'Panel without card',
	...demo(TabsPanelWithoutCard, TabsPanelWithoutCardSource)
});

PanelWithoutCard.test('interaction', switchTab);
