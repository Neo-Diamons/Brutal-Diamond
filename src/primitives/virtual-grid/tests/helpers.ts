import { createRawSnippet } from 'svelte';
import { render } from 'vitest-browser-svelte';
import VirtualGrid from '#lib/primitives/virtual-grid/VirtualGrid.svelte';
import { page } from 'vitest/browser';

/** Aspect ratios that the photos cycle through. */
export const ratios = [1, 0.75, 1.5, 0.5, 2];

/** Items of the grid. */
export const photos = Array.from({ length: 600 }, (_, id) => ({
	id,
	ratio: ratios[id % ratios.length]
}));

/** Renders a cell that names its photo. */
export const item = createRawSnippet<[(typeof photos)[number], number]>((photo) => ({
	render: () => `<div style="block-size: 100%">Photo ${photo().id}</div>`
}));

/** Height of a photo at this width. */
export const heightOf = (photo: (typeof photos)[number], width: number) => width / photo.ratio;

/** Scrolling containers created by `mountView`, to remove after each test. */
export const scrollers: HTMLElement[] = [];

/** Renders the grid in a new scrolling container. */
export async function mountView(props: Record<string, unknown> = {}) {
	const scroller = document.createElement('div');
	scroller.style.cssText =
		'inline-size: 600px; block-size: 400px; overflow-y: auto; --virtual-grid-gap: 0px';
	document.body.append(scroller);
	scrollers.push(scroller);

	const view = await render(VirtualGrid<(typeof photos)[number]>, {
		target: scroller,
		props: { items: photos, item, size: heightOf, ...props }
	});
	return { scroller, view };
}

/** Renders the grid and returns its scrolling container. */
export async function mount(props: Record<string, unknown> = {}) {
	return (await mountView(props)).scroller;
}

/** The mounted cells. */
export const cells = () => page.getByRole('listitem').elements() as HTMLElement[];

/** The distinct column positions of the mounted cells. */
export const columnsUsed = () => new Set(cells().map((cell) => cell.style.insetInlineStart));
