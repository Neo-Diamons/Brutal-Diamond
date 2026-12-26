<script lang="ts" module>
	import type { Snippet } from 'svelte';

	import type { ListRootProps } from '#lib/primitives/list';
	import type { ReachEndOptions, ScrollRegionOptions } from '#lib/utils/scroll/scroll';

	/** What `VirtualList` measured about its list, for items whose height depends on it. */
	export type VirtualListMetrics = {
		/** Width in pixels available to an item. `0` until the list is measured. */
		width: number;
		/** Space in pixels between two items. */
		gap: number;
	};

	/**
	 * How `VirtualList` learns the height of the items it does not draw: an `estimate` of one item,
	 * the `height` of the whole list, or the exact `size` of each item. Give exactly one of the
	 * three; `estimate` and `height` may be combined.
	 */
	export type VirtualListSizing<T> =
		| {
				/** CSS height of one item, such as `'4rem'`. Used until the first items are measured, and the scrollbar is only exact if every item is as tall as those. */
				estimate: string;
				/** CSS height of the full list, such as `'80rem'`, when it is known. Replaces the measured heights of the hidden items. */
				height?: string;
				/** Not used with `estimate`. */
				size?: undefined;
		  }
		| {
				/** CSS height of the full list, such as `'80rem'`, shared out evenly between the items. */
				height: string;
				/** CSS height of one item. Not needed with `height`. */
				estimate?: string;
				/** Not used with `height`. */
				size?: undefined;
		  }
		| {
				/** Height of each item in pixels, from its value, its index and the measured `width` and `gap`. Each item must be drawn exactly that tall. */
				size: (item: T, index: number, metrics: VirtualListMetrics) => number;
				/** Not used with `size`. */
				estimate?: undefined;
				/** Not used with `size`. */
				height?: undefined;
		  };

	/**
	 * Props of `VirtualList`, a long list that keeps only the items around the viewport mounted. Takes
	 * the props of `List.Root` (`variant`, `ordered`), which must keep no padding or border of its own.
	 * Each mounted item gets `aria-setsize` and `aria-posinset` so assistive technology announces the
	 * full list.
	 *
	 * @example
	 * ```svelte
	 * <script lang="ts">
	 * 	import { VirtualList, List } from 'brutal-diamond';
	 *
	 * 	let { people }: { people: { id: number; name: string }[] } = $props();
	 * <\/script>
	 *
	 * <VirtualList
	 * 	label="People"
	 * 	viewportHeight="24rem"
	 * 	items={people}
	 * 	estimate="3rem"
	 * 	key={(person) => person.id}
	 * >
	 * 	{#snippet item(person)}
	 * 		<List.Item>{person.name}</List.Item>
	 * 	{/snippet}
	 * </VirtualList>
	 * ```
	 *
	 * Give the height of each item with `size` when it is known or computed elsewhere, such as text
	 * measured by a layout library. The scrollbar is then exact, and each item must be drawn that tall:
	 *
	 * ```svelte
	 * <script lang="ts">
	 * 	import { VirtualList } from 'brutal-diamond';
	 *
	 * 	let { messages }: { messages: { id: number; lines: number }[] } = $props();
	 * <\/script>
	 *
	 * <VirtualList
	 * 	label="Messages"
	 * 	viewportHeight="24rem"
	 * 	items={messages}
	 * 	size={(message) => 24 + message.lines * 20}
	 * >
	 * 	{#snippet item(message)}
	 * 		<li style:block-size="{24 + message.lines * 20}px">Message {message.id}</li>
	 * 	{/snippet}
	 * </VirtualList>
	 * ```
	 *
	 * Without `viewportHeight` the list scrolls with the nearest scrollable ancestor, or the page;
	 * pass that element as `root` when it is not an ancestor. `item` receives the measured `width` and
	 * `gap`, so an item can lay itself out from them, and the same `metrics` reach `size`. The space
	 * between items is `--list-gap`.
	 *
	 * To load more items, append them to `items`. Put a "Load more" button in `footer`, which follows
	 * the last item (`header` precedes the first one), or load as the end comes near with `onreachend`, called once for each length of
	 * `items`, `threshold` pixels before the end:
	 *
	 * ```svelte
	 * <script lang="ts">
	 * 	import { VirtualList, List, Button, Spinner } from 'brutal-diamond';
	 *
	 * 	let { fetchPage }: { fetchPage: (page: number) => Promise<string[]> } = $props();
	 *
	 * 	let names = $state<string[]>([]);
	 * 	let loading = $state(false);
	 * 	let page = 0;
	 *
	 * 	async function loadMore() {
	 * 		loading = true;
	 * 		names.push(...(await fetchPage(page++)));
	 * 		loading = false;
	 * 	}
	 * <\/script>
	 *
	 * <VirtualList
	 * 	label="People"
	 * 	viewportHeight="24rem"
	 * 	items={names}
	 * 	estimate="3rem"
	 * >
	 * 	{#snippet item(name)}
	 * 		<List.Item>{name}</List.Item>
	 * 	{/snippet}
	 * 	{#snippet footer()}
	 * 		<Button disabled={loading} onclick={loadMore}>
	 * 			{#if loading}<Spinner size="sm" messages={{ label: 'Loading' }} />{/if}
	 * 			Load more
	 * 		</Button>
	 * 	{/snippet}
	 * </VirtualList>
	 * ```
	 */
	export type VirtualListProps<T> = Omit<ListRootProps, 'children'> &
		ScrollRegionOptions &
		ReachEndOptions &
		VirtualListSizing<T> & {
			/** The full list. Only the items near the viewport are mounted. */
			items: readonly T[];
			/** Draws one item, as a single element, from the item, its index in `items` and the measured `width` and `gap`. */
			item: Snippet<[T, number, VirtualListMetrics]>;
			/** Drawn before the first item, inside the scroll region, so it scrolls away with the content, such as a title. */
			header?: Snippet;
			/** Drawn after the last item, inside the scroll region, so it is reached by scrolling to the end, such as a "Load more" button. */
			footer?: Snippet;
			/** Identifies an item across renders. Defaults to its index. */
			key?: (item: T, index: number) => string | number;
			/** Items kept mounted beyond each edge of the viewport. Defaults to `5`. */
			overscan?: number;
		};
</script>

<script lang="ts" generics="T">
	import { untrack } from 'svelte';

	import { List } from '#lib/primitives/list';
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
		offsetsOf,
		rangeFromOffsets,
		reservedSize,
		visibleRange,
		type VirtualListRange
	} from './range';

	let {
		items,
		item,
		estimate,
		height,
		size,
		key = (_, index) => index,
		overscan = 5,
		header,
		footer,
		onreachend,
		threshold = 300,
		root,
		label,
		viewportHeight,
		ordered = false,
		start: firstNumber,
		class: className,
		style,
		...rest
	}: VirtualListProps<T> = $props();

	const firstBatch = 20;
	const shouldNotify = endNotifier();
	let list = $state<HTMLElement>();
	let region = $state<HTMLElement>();
	let stride = $state<number>();
	let gap = $state(0);
	let width = $state(0);
	let range = $state<VirtualListRange>({ start: 0, end: firstBatch });

	const end = $derived(Math.min(range.end, items.length));
	const first = $derived(Math.min(range.start, end));
	const mounted = $derived(items.slice(first, end));
	const metrics = $derived({ width, gap });
	const tops = $derived(
		size
			? offsetsOf(
					items.map((entry, index) => size(entry, index, metrics)),
					gap
				)
			: undefined
	);
	const before = $derived(
		tops
			? `${tops[first]}px`
			: reservedSize({ hidden: first, count: items.length, stride, estimate, height })
	);
	const after = $derived(
		tops
			? `${end < items.length ? tops[items.length] - tops[end] - gap : 0}px`
			: reservedSize({ hidden: items.length - end, count: items.length, stride, estimate, height })
	);
	const padding = $derived(`padding-block: ${before} ${after}; ${style ?? ''}`);

	function measureStride(element: HTMLElement, count: number): number | undefined {
		if (count === 0) return undefined;

		const style = getComputedStyle(element);
		const padding = pixels(style.paddingBlockStart) + pixels(style.paddingBlockEnd);
		const content = element.getBoundingClientRect().height - padding;

		return (content + pixels(style.rowGap)) / count;
	}

	let probed = { key: '', stride: 0 };

	function strideOfHeight(element: HTMLElement, fullHeight: string): number {
		const key = `${fullHeight}|${element.clientWidth}|${items.length}`;
		if (key === probed.key) return probed.stride;

		const probe = document.createElement('div');
		probe.style.cssText = `position: absolute; visibility: hidden; inline-size: 0; block-size: ${fullHeight}`;
		element.parentElement?.append(probe);
		const total = probe.getBoundingClientRect().height;
		probe.remove();

		probed = { key, stride: items.length ? total / items.length : 0 };
		return probed.stride;
	}

	function rangeFromStride(
		element: HTMLElement,
		offset: number,
		viewport: number
	): VirtualListRange {
		if (height) {
			const given = strideOfHeight(element, height);
			return visibleRange({ offset, viewport, stride: given, count: items.length, overscan });
		}

		if (stride === undefined || range.start === 0) {
			const measured = measureStride(element, element.children.length);
			if (measured && Math.abs(measured - (stride ?? 0)) > 0.5) stride = measured;
		}

		return visibleRange({ offset, viewport, stride: stride ?? 0, count: items.length, overscan });
	}

	function update(element: HTMLElement, scroller: HTMLElement | undefined): void {
		const { offset, viewport } = scrollPosition(element, scroller);

		const measuredGap = pixels(getComputedStyle(element).rowGap);
		if (Math.abs(measuredGap - gap) > 0.1) gap = measuredGap;
		if (element.clientWidth !== width) width = element.clientWidth;

		const next = tops
			? rangeFromOffsets(tops, { offset, viewport, overscan })
			: rangeFromStride(element, offset, viewport);
		if (next.start !== range.start || next.end !== range.end) range = next;

		if (onreachend && shouldNotify(distanceToEnd(element, scroller) <= threshold, items.length)) {
			onreachend();
		}
	}

	$effect(() => {
		const element = list;
		if (!element) return;

		const scroller = root ?? region ?? scrollParent(element);
		return trackScroll(element, scroller, () => untrack(() => update(element, scroller)));
	});

	$effect(() => {
		const element = list;
		const total = items.length;
		const from = first;
		void mounted;
		if (!element) return;

		Array.from(element.children).forEach((child, offset) => {
			child.setAttribute('aria-setsize', String(total));
			child.setAttribute('aria-posinset', String(from + offset + 1));
		});
	});

	$effect(() => {
		void region;
		void items.length;
		void stride;
		void tops;
		void range;
		if (!list) return;

		const element = list;
		const scroller = root ?? region ?? scrollParent(element);
		untrack(() => update(element, scroller));
	});
</script>

<ScrollRegion {label} height={viewportHeight} bind:element={region}>
	{@render header?.()}
	<List.Root
		{ordered}
		start={(firstNumber ?? 1) + first}
		class={className}
		style={padding}
		{@attach (element) => {
			list = element;
			return () => (list = undefined);
		}}
		{...rest}
	>
		{#each mounted as entry, offset (key(entry, first + offset))}
			{@render item(entry, first + offset, metrics)}
		{/each}
	</List.Root>
	{@render footer?.()}
</ScrollRegion>
