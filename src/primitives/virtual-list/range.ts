/** Slice of a list to keep mounted: items from `start` up to, not including, `end`. */
export type VirtualListRange = {
	/** Index of the first mounted item. */
	start: number;
	/** Index after the last mounted item. */
	end: number;
};

/** What `visibleRange` needs to know about the list and its scroller. */
export type RangeInput = {
	/** Distance from the top of the scroller's viewport to the top of the list, negative once scrolled past it. */
	offset: number;
	/** Height of the scroller's viewport. */
	viewport: number;
	/** Height of one item plus the gap after it. */
	stride: number;
	/** Number of items in the full list. */
	count: number;
	/** Items kept mounted beyond each edge of the viewport. */
	overscan: number;
};

function clamp(value: number, min: number, max: number): number {
	return Math.min(Math.max(value, min), max);
}

/**
 * Picks the items to keep mounted so the viewport, plus an overscan, is always filled.
 *
 * @param input - Position of the list in its scroller, and the size of its items.
 */
export function visibleRange(input: RangeInput): VirtualListRange {
	const { offset, viewport, stride, count, overscan } = input;
	if (count <= 0 || stride <= 0) return { start: 0, end: 0 };

	const firstVisible = Math.floor(-offset / stride);
	const lastVisible = Math.ceil((viewport - offset) / stride);
	const start = clamp(firstVisible - overscan, 0, count);
	const end = clamp(lastVisible + overscan, start, count);

	return { start, end };
}

/** What `reservedSize` needs to size the items outside a side of the range. */
export type ReserveInput = {
	/** Number of items on that side. */
	hidden: number;
	/** Number of items in the full list. */
	count: number;
	/** Measured item height plus gap, in pixels, or `undefined` before the first measure. */
	stride?: number;
	/** CSS height of one item, used until `stride` is measured. */
	estimate?: string;
	/** CSS height of the full list, shared out evenly between its items. */
	height?: string;
};

/**
 * Tells how tall the items outside a side of the range are, as a CSS length.
 *
 * @param input - The hidden items and what is known about their height.
 */
export function reservedSize(input: ReserveInput): string {
	const { hidden, count, stride, estimate, height } = input;
	if (hidden <= 0) return '0px';
	if (height) return `calc(${height} * ${hidden} / ${count})`;
	if (stride !== undefined) return `${hidden * stride}px`;
	return `calc(${hidden} * (${estimate ?? '0px'} + var(--list-gap)))`;
}

/**
 * Gives the distance from the top of the list to the top of each item, and to its end.
 *
 * @param sizes - Height of each item, in pixels.
 * @param gap - Space between two items, in pixels.
 */
export function offsetsOf(sizes: readonly number[], gap: number): number[] {
	const tops = [0];
	for (const size of sizes) tops.push(tops[tops.length - 1] + size + gap);
	return tops;
}

function firstAbove(tops: readonly number[], position: number): number {
	let low = 0;
	let high = tops.length - 1;
	while (low < high) {
		const middle = Math.ceil((low + high) / 2);
		if (tops[middle] <= position) low = middle;
		else high = middle - 1;
	}
	return low;
}

/**
 * Picks the items to keep mounted when the offset of each item is known.
 *
 * @param tops - Offsets from `offsetsOf`, with one more entry than there are items.
 * @param input - Position of the list in its scroller, and the overscan.
 */
export function rangeFromOffsets(
	tops: readonly number[],
	input: Pick<RangeInput, 'offset' | 'viewport' | 'overscan'>
): VirtualListRange {
	const count = tops.length - 1;
	if (count <= 0) return { start: 0, end: 0 };

	const first = Math.min(firstAbove(tops, -input.offset), count - 1);
	const last = Math.min(firstAbove(tops, input.viewport - input.offset) + 1, count);
	const start = clamp(first - input.overscan, 0, count);
	const end = clamp(last + input.overscan, start, count);

	return { start, end };
}
