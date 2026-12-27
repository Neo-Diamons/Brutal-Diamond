import { demo } from '#lib/testing/story/demo';
import { expect, within } from 'storybook/test';
import Progress from '#lib/primitives/progress/Progress.svelte';
import preview from '../../../.storybook/preview';
import ProgressShowcase from '#lib/primitives/progress/stories/ProgressShowcase.svelte';
import ProgressShowcaseSource from '#lib/primitives/progress/stories/ProgressShowcase.svelte?raw';
import ProgressStates from '#lib/primitives/progress/stories/ProgressStates.svelte';
import ProgressStatesSource from '#lib/primitives/progress/stories/ProgressStates.svelte?raw';
import ProgressUsage from '#lib/primitives/progress/stories/ProgressUsage.svelte';
import ProgressUsageSource from '#lib/primitives/progress/stories/ProgressUsage.svelte?raw';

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

export const Showcase = meta.story({
	...demo(ProgressShowcase, ProgressShowcaseSource, { controls: { disable: true } })
});

export const Usage = meta.story({
	...demo(ProgressUsage, ProgressUsageSource),
	args: { label: 'Upload', value: 40, showValue: true }
});

Usage.test('interaction', async ({ canvasElement }) => {
	const bar = within(canvasElement).getByRole('progressbar', { name: 'Upload' });
	await expect(bar).toHaveAttribute('aria-valuenow', '40');
});

export const States = meta.story({ ...demo(ProgressStates, ProgressStatesSource) });

States.test('interaction', async ({ canvasElement }) => {
	const canvas = within(canvasElement);
	await expect(canvas.getByRole('progressbar', { name: 'Syncing' })).not.toHaveAttribute(
		'aria-valuenow'
	);
	await expect(canvas.getByRole('progressbar', { name: 'Install' })).toHaveAttribute(
		'aria-valuenow',
		'100'
	);
});
