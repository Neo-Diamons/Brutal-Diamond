import { demo } from '#lib/testing/story/demo';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';

import Confirmation from '#lib/primitives/confirmation/Confirmation.svelte';
import preview from '../../../.storybook/preview';
import ConfirmationFlush from '#lib/primitives/confirmation/stories/ConfirmationFlush.svelte';
import ConfirmationFlushSource from '#lib/primitives/confirmation/stories/ConfirmationFlush.svelte?raw';
import ConfirmationShowcase from '#lib/primitives/confirmation/stories/ConfirmationShowcase.svelte';
import ConfirmationShowcaseSource from '#lib/primitives/confirmation/stories/ConfirmationShowcase.svelte?raw';
import ConfirmationUsage from '#lib/primitives/confirmation/stories/ConfirmationUsage.svelte';
import ConfirmationUsageSource from '#lib/primitives/confirmation/stories/ConfirmationUsage.svelte?raw';

const meta = preview.meta({
	title: 'Primitives/Confirmation',
	args: { onconfirm: fn() },
	component: Confirmation
});

export const Showcase = meta.story({
	...demo(ConfirmationShowcase, ConfirmationShowcaseSource, { controls: { disable: true } })
});

export const Usage = meta.story({ ...demo(ConfirmationUsage, ConfirmationUsageSource) });

Usage.test('interaction', async ({ args, canvasElement }) => {
	const canvas = within(canvasElement);
	await userEvent.click(canvas.getByRole('button', { name: 'Delete' }));
	await waitFor(() => expect(canvas.getByRole('dialog')).toBeVisible());
	await userEvent.click(canvas.getByRole('button', { name: 'Confirm' }));
	await expect(args.onconfirm).toHaveBeenCalledOnce();
});

export const Flush = meta.story({ ...demo(ConfirmationFlush, ConfirmationFlushSource) });
