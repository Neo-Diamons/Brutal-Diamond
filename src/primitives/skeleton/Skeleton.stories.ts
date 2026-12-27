import { demo } from '#lib/testing/story/demo';
import { expect, within } from 'storybook/test';
import Skeleton from '#lib/primitives/skeleton/Skeleton.svelte';
import preview from '../../../.storybook/preview';
import SkeletonText from '#lib/primitives/skeleton/stories/SkeletonText.svelte';
import SkeletonTextSource from '#lib/primitives/skeleton/stories/SkeletonText.svelte?raw';
import SkeletonParagraph from '#lib/primitives/skeleton/stories/SkeletonParagraph.svelte';
import SkeletonParagraphSource from '#lib/primitives/skeleton/stories/SkeletonParagraph.svelte?raw';
import SkeletonAroundComponents from '#lib/primitives/skeleton/stories/SkeletonAroundComponents.svelte';
import SkeletonAroundComponentsSource from '#lib/primitives/skeleton/stories/SkeletonAroundComponents.svelte?raw';
import SkeletonShapes from '#lib/primitives/skeleton/stories/SkeletonShapes.svelte';
import SkeletonShapesSource from '#lib/primitives/skeleton/stories/SkeletonShapes.svelte?raw';
import SkeletonShowcase from '#lib/primitives/skeleton/stories/SkeletonShowcase.svelte';
import SkeletonShowcaseSource from '#lib/primitives/skeleton/stories/SkeletonShowcase.svelte?raw';
import SkeletonUsage from '#lib/primitives/skeleton/stories/SkeletonUsage.svelte';
import SkeletonUsageSource from '#lib/primitives/skeleton/stories/SkeletonUsage.svelte?raw';

const meta = preview.meta({
	title: 'Primitives/Skeleton',
	component: Skeleton,
	argTypes: {
		shape: { control: 'select', options: ['text', 'rect', 'circle'] },
		width: { control: 'text' },
		height: { control: 'text' }
	}
});

export const Showcase = meta.story({
	...demo(SkeletonShowcase, SkeletonShowcaseSource, { controls: { disable: true } })
});

export const Usage = meta.story({ ...demo(SkeletonUsage, SkeletonUsageSource) });

export const Shapes = meta.story({ ...demo(SkeletonShapes, SkeletonShapesSource) });

export const Text = meta.story({ ...demo(SkeletonText, SkeletonTextSource) });

Text.test('interaction', async ({ canvasElement }) => {
	await expect(within(canvasElement).queryByRole('presentation')).toBeNull();
	await expect(canvasElement.querySelector('.skeleton')).toBeVisible();
});

export const Paragraph = meta.story({ ...demo(SkeletonParagraph, SkeletonParagraphSource) });

export const AroundComponents = meta.story({
	name: 'Around components',
	...demo(SkeletonAroundComponents, SkeletonAroundComponentsSource)
});

AroundComponents.test('interaction', async ({ canvasElement }) => {
	await expect(canvasElement.querySelectorAll('[data-skeleton]').length).toBe(14);
	await expect(canvasElement.querySelector('button[data-skeleton]')).toHaveProperty('inert', true);
	await expect(canvasElement.querySelector('input[type="range"][data-skeleton]')).not.toBeNull();
});
