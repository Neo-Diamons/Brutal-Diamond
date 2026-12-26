import { demo } from '#lib/testing/story/demo';
import { expect, within } from 'storybook/test';
import Separator from '#lib/primitives/separator/Separator.svelte';
import preview from '../../../.storybook/preview';
import SeparatorHorizontal from '#lib/primitives/separator/stories/SeparatorHorizontal.svelte';
import SeparatorHorizontalSource from '#lib/primitives/separator/stories/SeparatorHorizontal.svelte?raw';
import SeparatorVertical from '#lib/primitives/separator/stories/SeparatorVertical.svelte';
import SeparatorVerticalSource from '#lib/primitives/separator/stories/SeparatorVertical.svelte?raw';
import SeparatorDecorative from '#lib/primitives/separator/stories/SeparatorDecorative.svelte';
import SeparatorDecorativeSource from '#lib/primitives/separator/stories/SeparatorDecorative.svelte?raw';

const meta = preview.meta({
	title: 'Primitives/Separator',
	component: Separator,
	argTypes: {
		orientation: { control: 'select', options: ['horizontal', 'vertical'] },
		decorative: { control: 'boolean' }
	}
});

export const Horizontal = meta.story({ ...demo(SeparatorHorizontal, SeparatorHorizontalSource) });

Horizontal.test('interaction', async ({ canvasElement }) => {
	await expect(within(canvasElement).getByRole('separator')).toBeVisible();
});

export const Vertical = meta.story({ ...demo(SeparatorVertical, SeparatorVerticalSource) });

Vertical.test('interaction', async ({ canvasElement }) => {
	await expect(within(canvasElement).getByRole('separator')).toBeVisible();
});

export const Decorative = meta.story({ ...demo(SeparatorDecorative, SeparatorDecorativeSource) });

Decorative.test('interaction', async ({ canvasElement }) => {
	await expect(within(canvasElement).queryByRole('separator')).toBeNull();
});
