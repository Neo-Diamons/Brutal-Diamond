import { demo } from '#lib/testing/story/demo';
import { expect, within } from 'storybook/test';
import Spinner from '#lib/primitives/spinner/Spinner.svelte';
import preview from '../../../.storybook/preview';
import SpinnerSizes from '#lib/primitives/spinner/stories/SpinnerSizes.svelte';
import SpinnerSizesSource from '#lib/primitives/spinner/stories/SpinnerSizes.svelte?raw';
import SpinnerInAButton from '#lib/primitives/spinner/stories/SpinnerInAButton.svelte';
import SpinnerInAButtonSource from '#lib/primitives/spinner/stories/SpinnerInAButton.svelte?raw';
import SpinnerShowcase from '#lib/primitives/spinner/stories/SpinnerShowcase.svelte';
import SpinnerShowcaseSource from '#lib/primitives/spinner/stories/SpinnerShowcase.svelte?raw';

const meta = preview.meta({
	title: 'Primitives/Spinner',
	component: Spinner,
	argTypes: {
		size: { control: 'select', options: ['sm', 'md', 'lg'] },
		showLabel: { control: 'boolean' },
		messages: { control: 'object' }
	}
});

export const Showcase = meta.story({
	...demo(SpinnerShowcase, SpinnerShowcaseSource, { controls: { disable: true } })
});

export const Usage = meta.story();

Usage.test('interaction', async ({ canvasElement }) => {
	await expect(within(canvasElement).getByRole('status', { name: 'Loading' })).toBeVisible();
});

export const Sizes = meta.story({ ...demo(SpinnerSizes, SpinnerSizesSource) });

export const WithLabel = meta.story({
	name: 'With label',
	args: { showLabel: true, messages: { label: 'Saving your changes' } }
});

WithLabel.test('interaction', async ({ canvasElement }) => {
	const status = within(canvasElement).getByRole('status', { name: 'Saving your changes' });

	await expect(within(status).getByText('Saving your changes')).toBeVisible();
});

export const InAButton = meta.story({
	name: 'In a button',
	...demo(SpinnerInAButton, SpinnerInAButtonSource)
});
