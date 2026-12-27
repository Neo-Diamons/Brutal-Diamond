import { demo } from '#lib/testing/story/demo';
import { expect, within } from 'storybook/test';
import Separator from '#lib/primitives/separator/Separator.svelte';
import preview from '../../../.storybook/preview';
import SeparatorDecorative from '#lib/primitives/separator/stories/SeparatorDecorative.svelte';
import SeparatorDecorativeSource from '#lib/primitives/separator/stories/SeparatorDecorative.svelte?raw';
import SeparatorOrientations from '#lib/primitives/separator/stories/SeparatorOrientations.svelte';
import SeparatorOrientationsSource from '#lib/primitives/separator/stories/SeparatorOrientations.svelte?raw';
import SeparatorShowcase from '#lib/primitives/separator/stories/SeparatorShowcase.svelte';
import SeparatorShowcaseSource from '#lib/primitives/separator/stories/SeparatorShowcase.svelte?raw';
import SeparatorUsage from '#lib/primitives/separator/stories/SeparatorUsage.svelte';
import SeparatorUsageSource from '#lib/primitives/separator/stories/SeparatorUsage.svelte?raw';

const meta = preview.meta({
	title: 'Primitives/Separator',
	component: Separator,
	argTypes: {
		orientation: { control: 'select', options: ['horizontal', 'vertical'] },
		decorative: { control: 'boolean' }
	}
});

export const Showcase = meta.story({
	...demo(SeparatorShowcase, SeparatorShowcaseSource, { controls: { disable: true } })
});

export const Usage = meta.story({ ...demo(SeparatorUsage, SeparatorUsageSource) });

Usage.test('interaction', async ({ canvasElement }) => {
	await expect(within(canvasElement).getByRole('separator')).toBeVisible();
});

export const Orientations = meta.story({
	...demo(SeparatorOrientations, SeparatorOrientationsSource)
});

Orientations.test('interaction', async ({ canvasElement }) => {
	await expect(within(canvasElement).getAllByRole('separator')).toHaveLength(2);
});

export const Decorative = meta.story({ ...demo(SeparatorDecorative, SeparatorDecorativeSource) });

Decorative.test('interaction', async ({ canvasElement }) => {
	await expect(within(canvasElement).queryByRole('separator')).toBeNull();
});
