import { demo } from '#lib/testing/story/demo';
import { expect, within } from 'storybook/test';
import Badge from '#lib/primitives/badge/Badge.svelte';
import preview from '../../../.storybook/preview';
import BadgeCustomFill from '#lib/primitives/badge/stories/BadgeCustomFill.svelte';
import BadgeCustomFillSource from '#lib/primitives/badge/stories/BadgeCustomFill.svelte?raw';
import BadgeShowcase from '#lib/primitives/badge/stories/BadgeShowcase.svelte';
import BadgeShowcaseSource from '#lib/primitives/badge/stories/BadgeShowcase.svelte?raw';
import BadgeUsage from '#lib/primitives/badge/stories/BadgeUsage.svelte';
import BadgeUsageSource from '#lib/primitives/badge/stories/BadgeUsage.svelte?raw';
import BadgeVariants from '#lib/primitives/badge/stories/BadgeVariants.svelte';
import BadgeVariantsSource from '#lib/primitives/badge/stories/BadgeVariants.svelte?raw';

const meta = preview.meta({
	title: 'Primitives/Badge',
	component: Badge,
	argTypes: {
		variant: { control: 'select', options: ['primary', 'secondary', 'outline', 'destructive'] }
	}
});

export const Showcase = meta.story({
	...demo(BadgeShowcase, BadgeShowcaseSource, { controls: { disable: true } })
});

export const Usage = meta.story({ ...demo(BadgeUsage, BadgeUsageSource) });

Usage.test('interaction', async ({ canvasElement }) => {
	await expect(within(canvasElement).getByText('Badge')).toBeVisible();
});

export const Variants = meta.story({ ...demo(BadgeVariants, BadgeVariantsSource) });

Variants.test('interaction', async ({ canvasElement }) => {
	await expect(within(canvasElement).getByText('Destructive')).toBeVisible();
});

export const CustomFill = meta.story({
	name: 'Custom fill',
	...demo(BadgeCustomFill, BadgeCustomFillSource)
});

CustomFill.test('interaction', async ({ canvasElement }) => {
	await expect(within(canvasElement).getByText('Badge')).toBeVisible();
});
