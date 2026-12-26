import { demo } from '#lib/testing/story/demo';
import { expect, userEvent, within } from 'storybook/test';
import Tabs from '#lib/primitives/tabs/TabsRoot.svelte';
import { deviceActions } from '#lib/testing/story/devices';
import preview from '../../../.storybook/preview';
import TabsDefault from '#lib/primitives/tabs/stories/TabsDefault.svelte';
import TabsDefaultSource from '#lib/primitives/tabs/stories/TabsDefault.svelte?raw';
import TabsVertical from '#lib/primitives/tabs/stories/TabsVertical.svelte';
import TabsVerticalSource from '#lib/primitives/tabs/stories/TabsVertical.svelte?raw';
import TabsSecondary from '#lib/primitives/tabs/stories/TabsSecondary.svelte';
import TabsSecondarySource from '#lib/primitives/tabs/stories/TabsSecondary.svelte?raw';
import TabsDisabledTab from '#lib/primitives/tabs/stories/TabsDisabledTab.svelte';
import TabsDisabledTabSource from '#lib/primitives/tabs/stories/TabsDisabledTab.svelte?raw';
import TabsPanelWithoutCard from '#lib/primitives/tabs/stories/TabsPanelWithoutCard.svelte';
import TabsPanelWithoutCardSource from '#lib/primitives/tabs/stories/TabsPanelWithoutCard.svelte?raw';

const switchTab = async ({ canvasElement }: { canvasElement: HTMLElement }) => {
	const canvas = within(canvasElement);
	const projects = canvas.getByRole('tab', { name: 'Projects' });

	await userEvent.click(projects);
	await expect(projects).toHaveAttribute('aria-selected', 'true');
	await expect(canvas.getByRole('tabpanel')).toHaveTextContent('Your projects');
};

const meta = preview.meta({
	title: 'Primitives/Tabs',
	component: Tabs,
	argTypes: {
		orientation: { control: 'inline-radio', options: ['horizontal', 'vertical'] },
		variant: { control: 'select', options: ['primary', 'secondary'] }
	}
});

export const Default = meta.story({ ...demo(TabsDefault, TabsDefaultSource) });

Default.test('interaction', switchTab);

export const Vertical = meta.story({
	...demo(TabsVertical, TabsVerticalSource, {
		docs: { canvas: { additionalActions: deviceActions('30rem') } }
	}),
	args: { orientation: 'vertical' }
});

Vertical.test('interaction', switchTab);

export const Secondary = meta.story({
	...demo(TabsSecondary, TabsSecondarySource),
	args: { variant: 'secondary' }
});

Secondary.test('interaction', switchTab);

export const DisabledTab = meta.story({
	name: 'Disabled tab',
	...demo(TabsDisabledTab, TabsDisabledTabSource)
});

export const PanelWithoutCard = meta.story({
	name: 'Panel without card',
	...demo(TabsPanelWithoutCard, TabsPanelWithoutCardSource)
});

PanelWithoutCard.test('interaction', switchTab);
