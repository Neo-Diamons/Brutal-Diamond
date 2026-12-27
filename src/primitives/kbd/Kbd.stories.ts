import { demo } from '#lib/testing/story/demo';
import { expect, within } from 'storybook/test';
import Kbd from '#lib/primitives/kbd/Kbd.svelte';
import preview from '../../../.storybook/preview';
import KbdShowcase from '#lib/primitives/kbd/stories/KbdShowcase.svelte';
import KbdShowcaseSource from '#lib/primitives/kbd/stories/KbdShowcase.svelte?raw';
import KbdUsage from '#lib/primitives/kbd/stories/KbdUsage.svelte';
import KbdUsageSource from '#lib/primitives/kbd/stories/KbdUsage.svelte?raw';
import KbdVariants from '#lib/primitives/kbd/stories/KbdVariants.svelte';
import KbdVariantsSource from '#lib/primitives/kbd/stories/KbdVariants.svelte?raw';

const meta = preview.meta({
	title: 'Primitives/Kbd',
	component: Kbd,
	argTypes: { variant: { control: 'select', options: ['key', 'plain'] } }
});

export const Showcase = meta.story({
	...demo(KbdShowcase, KbdShowcaseSource, { controls: { disable: true } })
});

export const Usage = meta.story({ ...demo(KbdUsage, KbdUsageSource) });

Usage.test('interaction', async ({ canvasElement }) => {
	await expect(within(canvasElement).getByText('K')).toBeVisible();
});

export const Variants = meta.story({ ...demo(KbdVariants, KbdVariantsSource) });
