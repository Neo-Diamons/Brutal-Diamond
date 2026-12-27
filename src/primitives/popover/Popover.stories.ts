import { demo } from '#lib/testing/story/demo';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import Popover from '#lib/primitives/popover/Popover.svelte';
import preview from '../../../.storybook/preview';
import PopoverPlacements from '#lib/primitives/popover/stories/PopoverPlacements.svelte';
import PopoverPlacementsSource from '#lib/primitives/popover/stories/PopoverPlacements.svelte?raw';
import PopoverShowcase from '#lib/primitives/popover/stories/PopoverShowcase.svelte';
import PopoverShowcaseSource from '#lib/primitives/popover/stories/PopoverShowcase.svelte?raw';
import PopoverUsage from '#lib/primitives/popover/stories/PopoverUsage.svelte';
import PopoverUsageSource from '#lib/primitives/popover/stories/PopoverUsage.svelte?raw';

const meta = preview.meta({
	title: 'Primitives/Popover',
	component: Popover,
	args: { placement: 'bottom' },
	argTypes: {
		placement: {
			control: 'select',
			options: [
				'top',
				'bottom',
				'left',
				'right',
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
	...demo(PopoverShowcase, PopoverShowcaseSource, { controls: { disable: true } })
});

export const Usage = meta.story({ ...demo(PopoverUsage, PopoverUsageSource) });

Usage.test('interaction', async ({ canvasElement }) => {
	const canvas = within(canvasElement);
	await userEvent.click(canvas.getByRole('button', { name: 'Filters' }));
	await waitFor(() => expect(canvas.getByRole('dialog')).toBeVisible());
});

export const Placements = meta.story({ ...demo(PopoverPlacements, PopoverPlacementsSource) });
