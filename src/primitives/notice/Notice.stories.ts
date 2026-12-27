import { demo } from '#lib/testing/story/demo';
import { expect, within } from 'storybook/test';
import Notice from '#lib/primitives/notice/Notice.svelte';
import preview from '../../../.storybook/preview';
import NoticeShowcase from '#lib/primitives/notice/stories/NoticeShowcase.svelte';
import NoticeShowcaseSource from '#lib/primitives/notice/stories/NoticeShowcase.svelte?raw';
import NoticeUsage from '#lib/primitives/notice/stories/NoticeUsage.svelte';
import NoticeUsageSource from '#lib/primitives/notice/stories/NoticeUsage.svelte?raw';
import NoticeVariants from '#lib/primitives/notice/stories/NoticeVariants.svelte';
import NoticeVariantsSource from '#lib/primitives/notice/stories/NoticeVariants.svelte?raw';

const meta = preview.meta({ title: 'Primitives/Notice', component: Notice });

export const Showcase = meta.story({
	...demo(NoticeShowcase, NoticeShowcaseSource, { controls: { disable: true } })
});

export const Usage = meta.story({ ...demo(NoticeUsage, NoticeUsageSource) });

Usage.test('interaction', async ({ canvasElement }) => {
	await expect(within(canvasElement).getByRole('status')).toBeVisible();
});

export const Variants = meta.story({ ...demo(NoticeVariants, NoticeVariantsSource) });

Variants.test('interaction', async ({ canvasElement }) => {
	await expect(within(canvasElement).getByRole('alert')).toBeVisible();
});
