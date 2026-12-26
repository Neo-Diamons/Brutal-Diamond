import { demo } from '#lib/testing/story/demo';
import { expect, within } from 'storybook/test';
import Notice from '#lib/primitives/notice/Notice.svelte';
import preview from '../../../.storybook/preview';
import NoticeInfo from '#lib/primitives/notice/stories/NoticeInfo.svelte';
import NoticeInfoSource from '#lib/primitives/notice/stories/NoticeInfo.svelte?raw';
import NoticeError from '#lib/primitives/notice/stories/NoticeError.svelte';
import NoticeErrorSource from '#lib/primitives/notice/stories/NoticeError.svelte?raw';

const meta = preview.meta({ title: 'Primitives/Notice', component: Notice });

export const Info = meta.story({ ...demo(NoticeInfo, NoticeInfoSource) });

Info.test('interaction', async ({ canvasElement }) => {
	await expect(within(canvasElement).getByRole('status')).toBeVisible();
});

export const Error = meta.story({ ...demo(NoticeError, NoticeErrorSource) });

Error.test('interaction', async ({ canvasElement }) => {
	await expect(within(canvasElement).getByRole('alert')).toBeVisible();
});
