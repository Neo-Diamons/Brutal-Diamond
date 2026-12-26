import { demo } from '#lib/testing/story/demo';
import { expect, within } from 'storybook/test';
import Badge from '#lib/primitives/badge/Badge.svelte';
import preview from '../../../.storybook/preview';
import BadgePrimary from '#lib/primitives/badge/stories/BadgePrimary.svelte';
import BadgePrimarySource from '#lib/primitives/badge/stories/BadgePrimary.svelte?raw';
import BadgeSecondary from '#lib/primitives/badge/stories/BadgeSecondary.svelte';
import BadgeSecondarySource from '#lib/primitives/badge/stories/BadgeSecondary.svelte?raw';
import BadgeOutline from '#lib/primitives/badge/stories/BadgeOutline.svelte';
import BadgeOutlineSource from '#lib/primitives/badge/stories/BadgeOutline.svelte?raw';
import BadgeDestructive from '#lib/primitives/badge/stories/BadgeDestructive.svelte';
import BadgeDestructiveSource from '#lib/primitives/badge/stories/BadgeDestructive.svelte?raw';
import BadgeCustomFill from '#lib/primitives/badge/stories/BadgeCustomFill.svelte';
import BadgeCustomFillSource from '#lib/primitives/badge/stories/BadgeCustomFill.svelte?raw';

const meta = preview.meta({
	title: 'Primitives/Badge',
	component: Badge,
	argTypes: {
		variant: { control: 'select', options: ['primary', 'secondary', 'outline', 'destructive'] }
	}
});

export const Primary = meta.story({ ...demo(BadgePrimary, BadgePrimarySource) });

Primary.test('interaction', async ({ canvasElement }) => {
	await expect(within(canvasElement).getByText('Badge')).toBeVisible();
});

export const Secondary = meta.story({ ...demo(BadgeSecondary, BadgeSecondarySource) });

Secondary.test('interaction', async ({ canvasElement }) => {
	await expect(within(canvasElement).getByText('Badge')).toBeVisible();
});

export const Outline = meta.story({ ...demo(BadgeOutline, BadgeOutlineSource) });

Outline.test('interaction', async ({ canvasElement }) => {
	await expect(within(canvasElement).getByText('Badge')).toBeVisible();
});

export const Destructive = meta.story({ ...demo(BadgeDestructive, BadgeDestructiveSource) });

Destructive.test('interaction', async ({ canvasElement }) => {
	await expect(within(canvasElement).getByText('Badge')).toBeVisible();
});

export const CustomFill = meta.story({
	name: 'Custom fill',
	...demo(BadgeCustomFill, BadgeCustomFillSource)
});

CustomFill.test('interaction', async ({ canvasElement }) => {
	await expect(within(canvasElement).getByText('Badge')).toBeVisible();
});
