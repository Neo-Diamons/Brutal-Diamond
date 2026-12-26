import { demo } from '#lib/testing/story/demo';
import { expect, within } from 'storybook/test';
import Progress from '#lib/primitives/progress/Progress.svelte';
import preview from '../../../.storybook/preview';
import ProgressDefault from '#lib/primitives/progress/stories/ProgressDefault.svelte';
import ProgressDefaultSource from '#lib/primitives/progress/stories/ProgressDefault.svelte?raw';

const meta = preview.meta({
	title: 'Primitives/Progress',
	component: Progress,
	argTypes: {
		value: { control: { type: 'range', min: 0, max: 100 } },
		max: { control: 'number' },
		label: { control: 'text' },
		showValue: { control: 'boolean' }
	}
});

export const Default = meta.story({
	...demo(ProgressDefault, ProgressDefaultSource),
	args: { label: 'Upload', value: 40, showValue: true }
});

Default.test('interaction', async ({ canvasElement }) => {
	const bar = within(canvasElement).getByRole('progressbar', { name: 'Upload' });
	await expect(bar).toHaveAttribute('aria-valuenow', '40');
});

export const Indeterminate = meta.story({
	...demo(ProgressDefault, ProgressDefaultSource),
	args: { label: 'Syncing' }
});

Indeterminate.test('interaction', async ({ canvasElement }) => {
	const bar = within(canvasElement).getByRole('progressbar', { name: 'Syncing' });
	await expect(bar).not.toHaveAttribute('aria-valuenow');
});

export const Complete = meta.story({
	...demo(ProgressDefault, ProgressDefaultSource),
	args: { label: 'Install', value: 100, showValue: true }
});

Complete.test('interaction', async ({ canvasElement }) => {
	const bar = within(canvasElement).getByRole('progressbar', { name: 'Install' });
	await expect(bar).toHaveAttribute('aria-valuenow', '100');
});
