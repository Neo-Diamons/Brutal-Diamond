import { demo } from '#lib/testing/story/demo';
import { expect, userEvent, within } from 'storybook/test';
import { List } from '#lib/primitives/list';
import preview from '../../../.storybook/preview';
import ListBadges from '#lib/primitives/list/stories/ListBadges.svelte';
import ListBadgesSource from '#lib/primitives/list/stories/ListBadges.svelte?raw';
import ListDescriptions from '#lib/primitives/list/stories/ListDescriptions.svelte';
import ListDescriptionsSource from '#lib/primitives/list/stories/ListDescriptions.svelte?raw';
import ListOrdered from '#lib/primitives/list/stories/ListOrdered.svelte';
import ListOrderedSource from '#lib/primitives/list/stories/ListOrdered.svelte?raw';
import ListDisabled from '#lib/primitives/list/stories/ListDisabled.svelte';
import ListDisabledSource from '#lib/primitives/list/stories/ListDisabled.svelte?raw';
import ListLinks from '#lib/primitives/list/stories/ListLinks.svelte';
import ListLinksSource from '#lib/primitives/list/stories/ListLinks.svelte?raw';
import ListMixed from '#lib/primitives/list/stories/ListMixed.svelte';
import ListMixedSource from '#lib/primitives/list/stories/ListMixed.svelte?raw';
import ListLongLabel from '#lib/primitives/list/stories/ListLongLabel.svelte';
import ListLongLabelSource from '#lib/primitives/list/stories/ListLongLabel.svelte?raw';
import ListShowcase from '#lib/primitives/list/stories/ListShowcase.svelte';
import ListShowcaseSource from '#lib/primitives/list/stories/ListShowcase.svelte?raw';
import ListUsage from '#lib/primitives/list/stories/ListUsage.svelte';
import ListUsageSource from '#lib/primitives/list/stories/ListUsage.svelte?raw';
import ListVariants from '#lib/primitives/list/stories/ListVariants.svelte';
import ListVariantsSource from '#lib/primitives/list/stories/ListVariants.svelte?raw';

const selectSecondItem = async ({ canvasElement }: { canvasElement: HTMLElement }) => {
	const canvas = within(canvasElement);
	const all = canvas.getByRole('button', { name: /All items/ });
	const projects = canvas.getByRole('button', { name: /Projects/ });

	await userEvent.click(all);
	await expect(all).toHaveAttribute('aria-pressed', 'true');
	await userEvent.click(projects);
	await expect(projects).toHaveAttribute('aria-pressed', 'true');
	await expect(all).toHaveAttribute('aria-pressed', 'false');
};

const meta = preview.meta({
	title: 'Primitives/List',
	subcomponents: { 'List.Item': List.Item },
	component: List.Root,
	argTypes: { variant: { control: 'select', options: ['primary', 'secondary'] } }
});

export const Showcase = meta.story({
	...demo(ListShowcase, ListShowcaseSource, { controls: { disable: true } })
});

export const Usage = meta.story({ ...demo(ListUsage, ListUsageSource) });

Usage.test('interaction', selectSecondItem);

export const Variants = meta.story({ ...demo(ListVariants, ListVariantsSource) });

export const Disabled = meta.story({ ...demo(ListDisabled, ListDisabledSource) });

export const Badges = meta.story({ ...demo(ListBadges, ListBadgesSource) });

export const Descriptions = meta.story({ ...demo(ListDescriptions, ListDescriptionsSource) });

export const Ordered = meta.story({ ...demo(ListOrdered, ListOrderedSource) });

export const Links = meta.story({ ...demo(ListLinks, ListLinksSource) });

export const Mixed = meta.story({ ...demo(ListMixed, ListMixedSource) });

export const LongLabel = meta.story({
	name: 'Long label',
	...demo(ListLongLabel, ListLongLabelSource)
});
