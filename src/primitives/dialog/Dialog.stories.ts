import { demo } from '#lib/testing/story/demo';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import Dialog from '#lib/primitives/dialog/Dialog.svelte';
import preview from '../../../.storybook/preview';
import DialogSizes from '#lib/primitives/dialog/stories/DialogSizes.svelte';
import DialogSizesSource from '#lib/primitives/dialog/stories/DialogSizes.svelte?raw';
import DialogShowcase from '#lib/primitives/dialog/stories/DialogShowcase.svelte';
import DialogShowcaseSource from '#lib/primitives/dialog/stories/DialogShowcase.svelte?raw';
import DialogUsage from '#lib/primitives/dialog/stories/DialogUsage.svelte';
import DialogUsageSource from '#lib/primitives/dialog/stories/DialogUsage.svelte?raw';

const meta = preview.meta({
	title: 'Primitives/Dialog',
	component: Dialog,
	argTypes: { size: { control: 'inline-radio', options: ['sm', 'md', 'lg', 'full'] } }
});

export const Showcase = meta.story({
	...demo(DialogShowcase, DialogShowcaseSource, { controls: { disable: true } })
});

export const Usage = meta.story({ ...demo(DialogUsage, DialogUsageSource) });

Usage.test('interaction', async ({ canvasElement }) => {
	await userEvent.click(within(canvasElement).getByRole('button', { name: 'Open dialog' }));
	await waitFor(() => expect(within(canvasElement).getByRole('dialog')).toBeVisible());
});

export const Sizes = meta.story({ ...demo(DialogSizes, DialogSizesSource) });
