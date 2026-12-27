import { demo } from '#lib/testing/story/demo';
import { expect, userEvent, within } from 'storybook/test';
import RailRoot from '#lib/primitives/layout/rail/RailRoot.svelte';
import preview from '../../../../.storybook/preview';
import RailShowcase from '#lib/primitives/layout/rail/stories/RailShowcase.svelte';
import RailShowcaseSource from '#lib/primitives/layout/rail/stories/RailShowcase.svelte?raw';
import RailUsage from '#lib/primitives/layout/rail/stories/RailUsage.svelte';
import RailUsageSource from '#lib/primitives/layout/rail/stories/RailUsage.svelte?raw';
import RailGroups from '#lib/primitives/layout/rail/stories/RailGroups.svelte';
import RailGroupsSource from '#lib/primitives/layout/rail/stories/RailGroups.svelte?raw';

const meta = preview.meta({
	title: 'Primitives/Layout/Rail',
	component: RailRoot,
	parameters: { layout: 'fullscreen' }
});

export const Showcase = meta.story({
	...demo(RailShowcase, RailShowcaseSource, { controls: { disable: true } })
});

export const Usage = meta.story({ ...demo(RailUsage, RailUsageSource) });

Usage.test('interaction', async ({ canvasElement }) => {
	const canvas = within(canvasElement);
	await userEvent.click(canvas.getByRole('button', { name: 'Projects' }));
	await expect(canvas.getByRole('button', { name: 'Projects' })).toHaveAttribute(
		'aria-pressed',
		'true'
	);
});

export const Groups = meta.story({ ...demo(RailGroups, RailGroupsSource) });
