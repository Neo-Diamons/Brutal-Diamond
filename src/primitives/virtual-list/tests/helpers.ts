import { createRawSnippet } from 'svelte';
import { render } from 'vitest-browser-svelte';
import VirtualList from '#lib/primitives/virtual-list/VirtualList.svelte';
import { page } from 'vitest/browser';

/** Items of the list. */
export const rows = Array.from({ length: 1000 }, (_, index) => `Row ${index}`);

/** Renders a row with its text. */
export const item = createRawSnippet<[string, number]>((row) => ({
	render: () => `<div role="listitem" style="block-size: 3rem">${row()}</div>`
}));

/** Style that makes the container scroll. */
export const scrollerStyle = 'block-size: 15rem; overflow-y: auto; --list-gap: 0px;';

/** Renders the list and returns its scrolling container. */
export async function mount(props: Record<string, unknown> = {}) {
	const view = await render(VirtualList<string>, {
		items: rows,
		item,
		estimate: '3rem',
		...props
	});
	view.container.style.cssText = scrollerStyle;
	return view.container;
}

/** How many rows are mounted. */
export const mountedRows = () => page.getByRole('listitem').elements().length;
