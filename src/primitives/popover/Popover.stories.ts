import { demo } from '#lib/testing/story/demo';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import Popover from '#lib/primitives/popover/Popover.svelte';
import preview from '../../../.storybook/preview';
import PopoverDefault from '#lib/primitives/popover/stories/PopoverDefault.svelte';
import PopoverDefaultSource from '#lib/primitives/popover/stories/PopoverDefault.svelte?raw';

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

export const Default = meta.story({ ...demo(PopoverDefault, PopoverDefaultSource) });

Default.test('interaction', async ({ canvasElement }) => {
	const canvas = within(canvasElement);
	await userEvent.click(canvas.getByRole('button', { name: 'Filters' }));
	await waitFor(() => expect(canvas.getByRole('dialog')).toBeVisible());
});
