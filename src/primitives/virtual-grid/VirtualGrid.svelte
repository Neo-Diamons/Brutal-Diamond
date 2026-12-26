<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	import type { ReachEndOptions, ScrollRegionOptions } from '#lib/utils/scroll/scroll';

	/**
	 * How `VirtualGrid` learns the height of each item: the `size` of each one, which allows masonry
	 * and full width items, or one `cellSize` for all of them, which is much cheaper on a long list.
	 * Give exactly one of the two.
	 */
	export type VirtualGridSizing<T> =
		| {
				/** Height in pixels of an item, from the item, the width it is drawn at (a column, or the whole grid for a full width item) and its index. The item is drawn exactly that tall. */
				size: (item: T, width: number, index: number) => number;
				/** Not used with `size`. */
				cellSize?: undefined;
		  }
		| {
				/** Height in pixels of every item, or a function of the column width, such as `(width) => width` for squares. Items then fill the rows and the visible ones are found without looking at the others. */
				cellSize: number | ((width: number) => number);
				/** Not used with `cellSize`. */
				size?: undefined;
		  };

	/**
	 * Props of `VirtualGrid`, a masonry grid that keeps only the cards near the viewport mounted. Also
	 * accepts any `<div>` attribute, and its wrapper must have no padding or border of its own.
	 *
	 * @example
	 * ```svelte
	 * <script lang="ts">
	 * 	import { VirtualGrid } from 'brutal-diamond';
	 *
	 * 	let { photos }: { photos: { id: number; src: string; ratio: number }[] } = $props();
	 * <\/script>
	 *
	 * <VirtualGrid
	 * 	label="Photos"
	 * 	viewportHeight="30rem"
	 * 	items={photos}
	 * 	columns={(width) => (width > 600 ? 3 : 2)}
	 * 	size={(photo, width) => width / photo.ratio}
	 * 	key={(photo) => photo.id}
	 * >
	 * 	{#snippet item(photo)}
	 * 		<img src={photo.src} alt="" style="inline-size: 100%; block-size: 100%; object-fit: cover" />
	 * 	{/snippet}
	 * </VirtualGrid>
	 * ```
	 *
	 * Every item is drawn in an absolutely positioned box, so `size` must return its exact height. Use
	 * `flow="rows"` to fill the columns left to right, and `span` to give a section heading the whole
	 * width:
	 *
	 * ```svelte
	 * <script lang="ts">
	 * 	import { VirtualGrid } from 'brutal-diamond';
	 *
	 * 	type Entry = { id: number; title: string; heading?: boolean };
	 *
	 * 	let { entries }: { entries: Entry[] } = $props();
	 * <\/script>
	 *
	 * <VirtualGrid
	 * 	label="Catalogue"
	 * 	viewportHeight="30rem"
	 * 	items={entries}
	 * 	flow="rows"
	 * 	columns={4}
	 * 	span={(entry) => (entry.heading ? 'all' : 1)}
	 * 	size={(entry, width) => (entry.heading ? 48 : width)}
	 * 	key={(entry) => entry.id}
	 * >
	 * 	{#snippet item(entry)}
	 * 		<strong>{entry.title}</strong>
	 * 	{/snippet}
	 * </VirtualGrid>
	 * ```
	 *
	 * When every item has the same height, give `cellSize` instead of `size`. The items fill the rows,
	 * and only the visible ones are computed, so the list can hold a very large number of items. A
	 * function of the column width keeps the cells square:
	 *
	 * ```svelte
	 * <script lang="ts">
	 * 	import { VirtualGrid } from 'brutal-diamond';
	 *
	 * 	let { avatars }: { avatars: { id: number; src: string }[] } = $props();
	 * <\/script>
	 *
	 * <VirtualGrid
	 * 	label="Avatars"
	 * 	viewportHeight="30rem"
	 * 	items={avatars}
	 * 	columns={(width) => Math.max(1, Math.floor(width / 160))}
	 * 	cellSize={(width) => width}
	 * 	key={(avatar) => avatar.id}
	 * >
	 * 	{#snippet item(avatar)}
	 * 		<img src={avatar.src} alt="" style="inline-size: 100%; block-size: 100%; object-fit: cover" />
	 * 	{/snippet}
	 * </VirtualGrid>
	 * ```
	 *
	 * To load more items as the end comes near, append them to `items` in `onreachend`. It is called
	 * once for each length of `items`, `threshold` pixels before the end, so a load that is still
	 * pending is not asked for twice:
	 *
	 * ```svelte
	 * <script lang="ts">
	 * 	import { VirtualGrid } from 'brutal-diamond';
	 *
	 * 	let { fetchPage }: { fetchPage: (page: number) => Promise<string[]> } = $props();
	 *
	 * 	let covers = $state<string[]>([]);
	 * 	let page = 0;
	 *
	 * 	async function loadMore() {
	 * 		covers.push(...(await fetchPage(page++)));
	 * 	}
	 * <\/script>
	 *
	 * <VirtualGrid
	 * 	label="Covers"
	 * 	viewportHeight="30rem"
	 * 	items={covers}
	 * 	cellSize={200}
	 * 	onreachend={loadMore}
	 * >
	 * 	{#snippet item(src)}
	 * 		<img {src} alt="" style="inline-size: 100%; block-size: 100%; object-fit: cover" />
	 * 	{/snippet}
	 * </VirtualGrid>
	 * ```
	 *
	 * Without `viewportHeight` the grid scrolls with the nearest scrollable ancestor, or the page; pass
	 * that element as `root` when it is not an ancestor. Each mounted card gets `aria-setsize` and
	 * `aria-posinset`. The spacing between cards is `--virtual-grid-gap`, which leaves room for the
	 * card shadow.
	 */
	export type VirtualGridProps<T> = Omit<HTMLAttributes<HTMLDivElement>, 'children'> &
		ScrollRegionOptions &
		ReachEndOptions &
		VirtualGridSizing<T> & {
			/** The full list. Only the items near the viewport are mounted. */
			items: readonly T[];
			/** Draws one item inside a box of the width of a column and the height given by `size`. */
			item: Snippet<[T, number]>;
			/** How the items fill the columns: each in the shortest column, or left to right in rows. Not used with `cellSize`, which always fills in rows. Defaults to `'masonry'`. */
			flow?: GridFlow;
			/** Gives `'all'` to an item that takes the whole width, such as a section heading, and `1` to the others. Not used with `cellSize`. Defaults to `1`. */
			span?: (item: T, index: number) => 'all' | 1;
			/** Number of columns, or a function of the grid width in pixels. Defaults to `3`. */
			columns?: number | ((width: number) => number);
			/** Drawn before the first item, inside the scroll region, so it scrolls away with the content, such as a title. */
			header?: Snippet;
			/** Drawn after the last item, inside the scroll region, so it is reached by scrolling to the end, such as a "Load more" button. */
			footer?: Snippet;
			/** Identifies an item across renders. Defaults to its index. */
			key?: (item: T, index: number) => string | number;
			/** Distance in pixels kept mounted beyond each edge of the viewport. Defaults to `600`. */
			overscan?: number;
		};
</script>

<script lang="ts" generics="T">
	import { untrack } from 'svelte';

	import ScrollRegion from '#lib/utils/scroll/ScrollRegion.svelte';
	import {
		distanceToEnd,
		endNotifier,
		pixels,
		scrollParent,
		scrollPosition,
		trackScroll
	} from '#lib/utils/scroll/scroll';
	import {
		columnsOf,
		layoutGrid,
		placementsBetween,
		uniformHeight,
		uniformPlacementsBetween,
		type GridFlow
	} from './masonry';

	let {
		items,
		item,
		size,
		cellSize,
		flow = 'masonry',
		span,
		columns = 3,
		key = (_, index) => index,
		overscan = 600,
		header,
		footer,
		onreachend,
		threshold = 300,
		root,
		label,
		viewportHeight,
		class: className,
		style,
		...rest
	}: VirtualGridProps<T> = $props();

	let grid = $state<HTMLElement>();
	let region = $state<HTMLElement>();
	let width = $state(0);
	let gap = $state(0);
	let band = $state({ from: 0, to: 0 });

	const columnCount = $derived(columnsOf(typeof columns === 'function' ? columns(width) : columns));
	const columnWidth = $derived(Math.max(0, (width - (columnCount - 1) * gap) / columnCount));
	const cellHeight = $derived(
		cellSize === undefined
			? 0
			: Math.max(0, typeof cellSize === 'function' ? cellSize(columnWidth) : cellSize)
	);
	const layout = $derived(
		size && width > 0
			? layoutGrid(
					items.map((entry, index) => {
						const full = span?.(entry, index) === 'all';
						return { full, height: size(entry, full ? width : columnWidth, index) };
					}),
					columnCount,
					gap,
					flow
				)
			: layoutGrid([], 1, 0)
	);
	const totalHeight = $derived(
		cellSize === undefined
			? layout.height
			: uniformHeight(width > 0 ? items.length : 0, columnCount, cellHeight, gap)
	);
	const visible = $derived(
		cellSize === undefined
			? placementsBetween(layout, band.from, band.to)
			: uniformPlacementsBetween(
					width > 0 ? items.length : 0,
					columnCount,
					cellHeight,
					gap,
					band.from,
					band.to
				)
	);
	const shouldNotify = endNotifier();

	function update(element: HTMLElement, scroller: HTMLElement | undefined): void {
		const measuredWidth = element.clientWidth;
		const settled = width > 0 && measuredWidth === width;
		if (measuredWidth !== width) width = measuredWidth;

		const measuredGap = pixels(getComputedStyle(element).rowGap);
		if (Math.abs(measuredGap - gap) > 0.1) gap = measuredGap;

		const { offset, viewport } = scrollPosition(element, scroller);
		const step = Math.max(1, overscan / 2);
		const from = Math.floor((-offset - overscan) / step) * step;
		const to = Math.ceil((viewport - offset + overscan) / step) * step;
		if (from !== band.from || to !== band.to) band = { from, to };

		const near = settled && distanceToEnd(element, scroller) <= threshold;
		if (onreachend && shouldNotify(near, items.length)) {
			onreachend();
		}
	}

	$effect(() => {
		const element = grid;
		if (!element) return;

		const scroller = root ?? region ?? scrollParent(element);
		return trackScroll(element, scroller, () => untrack(() => update(element, scroller)));
	});
</script>

<ScrollRegion {label} height={viewportHeight} bind:element={region}>
	{@render header?.()}
	<div
		role="list"
		class={['virtual-grid', className]}
		style:block-size="{totalHeight}px"
		{style}
		{@attach (element) => {
			grid = element;
			return () => (grid = undefined);
		}}
		{...rest}
	>
		{#each visible as placement (key(items[placement.index], placement.index))}
			<div
				role="listitem"
				class="cell"
				aria-setsize={items.length}
				aria-posinset={placement.index + 1}
				style:inset-block-start="{placement.top}px"
				style:inset-inline-start="{placement.full ? 0 : placement.column * (columnWidth + gap)}px"
				style:inline-size="{placement.full ? width : columnWidth}px"
				style:block-size="{placement.height}px"
			>
				{@render item(items[placement.index], placement.index)}
			</div>
		{/each}
	</div>
	{@render footer?.()}
</ScrollRegion>

<style>
	@layer bd.components {
		.virtual-grid {
			position: relative;
			inline-size: 100%;
			gap: var(--virtual-grid-gap);
		}
		.cell {
			position: absolute;
		}
	}
</style>
