import { demo } from '#lib/testing/story/demo';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import Tooltip from '#lib/primitives/tooltip/Tooltip.svelte';
import preview from '../../../.storybook/preview';
import TooltipDefault from '#lib/primitives/tooltip/stories/TooltipDefault.svelte';
import TooltipDefaultSource from '#lib/primitives/tooltip/stories/TooltipDefault.svelte?raw';
import TooltipTopNoDelay from '#lib/primitives/tooltip/stories/TooltipTopNoDelay.svelte';
import TooltipTopNoDelaySource from '#lib/primitives/tooltip/stories/TooltipTopNoDelay.svelte?raw';

const meta = preview.meta({
	title: 'Primitives/Tooltip',
	component: Tooltip,
	args: { placement: 'bottom', delay: 300 },
	argTypes: {
		placement: { control: 'select', options: ['top', 'bottom', 'left', 'right'] }
	}
});

export const Default = meta.story({ ...demo(TooltipDefault, TooltipDefaultSource) });

Default.test('interaction', async ({ canvasElement }) => {
	const canvas = within(canvasElement);
	await userEvent.hover(canvas.getByRole('link', { name: 'Svelte' }));
	await waitFor(() => expect(canvas.getByRole('tooltip')).toBeVisible());
});

export const TopNoDelay = meta.story({
	name: 'Top, no delay',
	...demo(TooltipTopNoDelay, TooltipTopNoDelaySource),
	args: { placement: 'top', delay: 0 }
});
