import { demo } from '#lib/testing/story/demo';
import { expect, within } from 'storybook/test';
import Kbd from '#lib/primitives/kbd/Kbd.svelte';
import preview from '../../../.storybook/preview';
import KbdKey from '#lib/primitives/kbd/stories/KbdKey.svelte';
import KbdKeySource from '#lib/primitives/kbd/stories/KbdKey.svelte?raw';
import KbdPlain from '#lib/primitives/kbd/stories/KbdPlain.svelte';
import KbdPlainSource from '#lib/primitives/kbd/stories/KbdPlain.svelte?raw';

const meta = preview.meta({
	title: 'Primitives/Kbd',
	component: Kbd,
	argTypes: { variant: { control: 'select', options: ['key', 'plain'] } }
});

export const Key = meta.story({ ...demo(KbdKey, KbdKeySource) });

Key.test('interaction', async ({ canvasElement }) => {
	await expect(within(canvasElement).getByText('K')).toBeVisible();
});

export const Plain = meta.story({ ...demo(KbdPlain, KbdPlainSource), args: { variant: 'plain' } });
