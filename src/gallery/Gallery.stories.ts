import { demo } from '#lib/testing/story/demo';
import { expect, within } from 'storybook/test';
import preview from '../../.storybook/preview';
import GalleryAllPrimitives from '#lib/gallery/stories/GalleryAllPrimitives.svelte';
import GalleryAllPrimitivesSource from '#lib/gallery/stories/GalleryAllPrimitives.svelte?raw';

const meta = preview.meta({
	title: 'Overview/Gallery',
	tags: ['!autodocs'],
	parameters: { layout: 'fullscreen', options: { showPanel: false } }
});

export const AllPrimitives = meta.story({
	name: 'All primitives',
	...demo(GalleryAllPrimitives, GalleryAllPrimitivesSource)
});

AllPrimitives.test('interaction', async ({ canvasElement }) => {
	const canvas = within(canvasElement);

	const links = canvas.getAllByRole('link', { name: /^View story/ });
	await expect(links).toHaveLength(44);
	await expect(canvas.getByRole('link', { name: 'View story, Form/Input' })).toHaveAttribute(
		'href',
		expect.stringContaining('primitives-form-input--docs')
	);
});
