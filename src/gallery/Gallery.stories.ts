import { demo } from '#lib/testing/story/demo';
import { expect, within } from 'storybook/test';
import preview from '../../.storybook/preview';
import GalleryAllPrimitives from '#lib/gallery/stories/GalleryAllPrimitives.svelte';
import GalleryAllPrimitivesSource from '#lib/gallery/stories/GalleryAllPrimitives.svelte?raw';

const meta = preview.meta({
	title: 'Gallery',
	tags: ['!autodocs'],
	parameters: { layout: 'fullscreen', options: { showPanel: false } }
});

export const Gallery = meta.story({
	...demo(GalleryAllPrimitives, GalleryAllPrimitivesSource)
});

export const GalleryTest = meta.story({
	...demo(GalleryAllPrimitives, GalleryAllPrimitivesSource),
	tags: ['!dev', '!autodocs']
});

GalleryTest.test('interaction', async ({ canvasElement }) => {
	const canvas = within(canvasElement);

	const links = canvas.getAllByRole('link', { name: /^View story/ });
	await expect(links).toHaveLength(44);
	await expect(canvas.getByRole('link', { name: 'View story, Form/Input' })).toHaveAttribute(
		'href',
		expect.stringContaining('primitives-form-input--docs')
	);
});
