import { demo } from '#lib/testing/story/demo';
import { expect, within } from 'storybook/test';
import Avatar from '#lib/primitives/avatar/Avatar.svelte';
import preview from '../../../.storybook/preview';
import AvatarSizes from '#lib/primitives/avatar/stories/AvatarSizes.svelte';
import AvatarSizesSource from '#lib/primitives/avatar/stories/AvatarSizes.svelte?raw';
import AvatarShowcase from '#lib/primitives/avatar/stories/AvatarShowcase.svelte';
import AvatarShowcaseSource from '#lib/primitives/avatar/stories/AvatarShowcase.svelte?raw';

const picture =
	"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 96 96'><rect width='96' height='96' fill='%23ffffff'/><circle cx='48' cy='38' r='16' fill='%23000000'/><path d='M16 104c0-22 14-38 32-38s32 16 32 38z' fill='%23000000'/></svg>";

const meta = preview.meta({
	title: 'Primitives/Avatar',
	component: Avatar,
	argTypes: {
		size: { control: 'select', options: ['sm', 'md', 'lg'] }
	},
	args: { name: 'Ada Lovelace' }
});

export const Showcase = meta.story({
	...demo(AvatarShowcase, AvatarShowcaseSource, { controls: { disable: true } })
});

export const Usage = meta.story();

Usage.test('interaction', async ({ canvasElement }) => {
	await expect(within(canvasElement).getByRole('img', { name: 'Ada Lovelace' })).toBeVisible();
});

export const Sizes = meta.story({ ...demo(AvatarSizes, AvatarSizesSource) });

export const Picture = meta.story({ args: { src: picture } });

Picture.test('interaction', async ({ canvasElement }) => {
	await expect(within(canvasElement).getByRole('img', { name: 'Ada Lovelace' })).toBeVisible();
});

export const BrokenPicture = meta.story({
	name: 'Broken picture',
	args: { src: 'https://invalid.invalid/missing.png' }
});
