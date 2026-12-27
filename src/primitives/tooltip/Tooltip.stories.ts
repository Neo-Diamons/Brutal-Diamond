import { demo } from '#lib/testing/story/demo';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import Tooltip from '#lib/primitives/tooltip/Tooltip.svelte';
import preview from '../../../.storybook/preview';
import TooltipTopNoDelay from '#lib/primitives/tooltip/stories/TooltipTopNoDelay.svelte';
import TooltipTopNoDelaySource from '#lib/primitives/tooltip/stories/TooltipTopNoDelay.svelte?raw';
import TooltipPlacements from '#lib/primitives/tooltip/stories/TooltipPlacements.svelte';
import TooltipPlacementsSource from '#lib/primitives/tooltip/stories/TooltipPlacements.svelte?raw';
import TooltipShowcase from '#lib/primitives/tooltip/stories/TooltipShowcase.svelte';
import TooltipShowcaseSource from '#lib/primitives/tooltip/stories/TooltipShowcase.svelte?raw';
import TooltipUsage from '#lib/primitives/tooltip/stories/TooltipUsage.svelte';
import TooltipUsageSource from '#lib/primitives/tooltip/stories/TooltipUsage.svelte?raw';

const meta = preview.meta({
	title: 'Primitives/Tooltip',
	component: Tooltip,
	args: { placement: 'bottom', delay: 300 },
	argTypes: {
		placement: { control: 'select', options: ['top', 'bottom', 'left', 'right'] }
	}
});

export const Showcase = meta.story({
	...demo(TooltipShowcase, TooltipShowcaseSource, { controls: { disable: true } })
});

export const Usage = meta.story({ ...demo(TooltipUsage, TooltipUsageSource) });

Usage.test('interaction', async ({ canvasElement }) => {
	const canvas = within(canvasElement);
	await userEvent.hover(canvas.getByRole('link', { name: 'Svelte' }));
	await waitFor(() => expect(canvas.getByRole('tooltip')).toBeVisible());
});

export const Placements = meta.story({ ...demo(TooltipPlacements, TooltipPlacementsSource) });

export const TopNoDelay = meta.story({
	name: 'Top, no delay',
	...demo(TooltipTopNoDelay, TooltipTopNoDelaySource),
	args: { placement: 'top', delay: 0 }
});
