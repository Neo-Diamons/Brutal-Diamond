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

const stories = Object.values(
	import.meta.glob<string>('../primitives/**/*.stories.ts', {
		query: '?raw',
		import: 'default',
		eager: true
	})
);

const gallery = {
	...demo(GalleryAllPrimitives, GalleryAllPrimitivesSource),
	render: (_args: unknown, { globals }: { globals: Record<string, unknown> }) => ({
		Component: GalleryAllPrimitives,
		props: { globals }
	})
};

export const Gallery = meta.story({ ...gallery });

export const GalleryTest = meta.story({ ...gallery, tags: ['!dev', '!autodocs'] });

GalleryTest.test('interaction', async ({ canvasElement }) => {
	const canvas = within(canvasElement);

	const links = canvas.getAllByRole('link', { name: /^View story/ });
	await expect(links).toHaveLength(44);
	await expect(canvas.getByRole('link', { name: 'View story, Form/Input' })).toHaveAttribute(
		'href',
		expect.stringContaining('primitives-form-input--docs')
	);

	const frames = canvas.getAllByTitle(/ showcase$/);
	await expect(frames).toHaveLength(4);
	for (const frame of frames) {
		const title = `Primitives/${frame.title.replace(' showcase', '')}`;
		const source = stories.find((story) => story.includes(`title: '${title}'`));
		await expect(source).toContain('export const Showcase =');
		await expect(frame).toHaveAttribute(
			'src',
			expect.stringContaining(`${title.toLowerCase().replaceAll('/', '-')}--showcase`)
		);
	}
});

export const GalleryGlobalsTest = meta.story({
	...gallery,
	tags: ['!dev', '!autodocs'],
	globals: { theme: 'modern', mode: 'dark', density: 'compact', direction: 'rtl' }
});

GalleryGlobalsTest.test('frames follow the toolbar', async ({ canvasElement }) => {
	for (const frame of within(canvasElement).getAllByTitle(/ showcase$/)) {
		await expect(frame).toHaveAttribute(
			'src',
			expect.stringContaining('globals=theme:modern;mode:dark;density:compact;direction:rtl')
		);
	}
});
