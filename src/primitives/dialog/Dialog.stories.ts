import { demo } from '#lib/testing/story/demo';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import Dialog from '#lib/primitives/dialog/Dialog.svelte';
import preview from '../../../.storybook/preview';
import DialogDefault from '#lib/primitives/dialog/stories/DialogDefault.svelte';
import DialogDefaultSource from '#lib/primitives/dialog/stories/DialogDefault.svelte?raw';
import DialogSizes from '#lib/primitives/dialog/stories/DialogSizes.svelte';
import DialogSizesSource from '#lib/primitives/dialog/stories/DialogSizes.svelte?raw';

const meta = preview.meta({
	title: 'Primitives/Dialog',
	component: Dialog,
	argTypes: { size: { control: 'inline-radio', options: ['sm', 'md', 'lg', 'full'] } }
});

export const Default = meta.story({ ...demo(DialogDefault, DialogDefaultSource) });

Default.test('interaction', async ({ canvasElement }) => {
	await userEvent.click(within(canvasElement).getByRole('button', { name: 'Open dialog' }));
	await waitFor(() => expect(within(canvasElement).getByRole('dialog')).toBeVisible());
});

export const Sizes = meta.story({ ...demo(DialogSizes, DialogSizesSource) });
