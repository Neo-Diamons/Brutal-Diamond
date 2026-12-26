import { demo } from '#lib/testing/story/demo';
import { expect, userEvent, waitFor, within, fn } from 'storybook/test';

import Confirmation from '#lib/primitives/confirmation/Confirmation.svelte';
import preview from '../../../.storybook/preview';
import ConfirmationDefault from '#lib/primitives/confirmation/stories/ConfirmationDefault.svelte';
import ConfirmationDefaultSource from '#lib/primitives/confirmation/stories/ConfirmationDefault.svelte?raw';
import ConfirmationFlush from '#lib/primitives/confirmation/stories/ConfirmationFlush.svelte';
import ConfirmationFlushSource from '#lib/primitives/confirmation/stories/ConfirmationFlush.svelte?raw';

const meta = preview.meta({
	title: 'Primitives/Confirmation',
	args: { onconfirm: fn() },
	component: Confirmation
});

export const Default = meta.story({ ...demo(ConfirmationDefault, ConfirmationDefaultSource) });

Default.test('interaction', async ({ args, canvasElement }) => {
	const canvas = within(canvasElement);
	await userEvent.click(canvas.getByRole('button', { name: 'Delete' }));
	await waitFor(() => expect(canvas.getByRole('dialog')).toBeVisible());
	await userEvent.click(canvas.getByRole('button', { name: 'Confirm' }));
	await expect(args.onconfirm).toHaveBeenCalledOnce();
});

export const Flush = meta.story({ ...demo(ConfirmationFlush, ConfirmationFlushSource) });
