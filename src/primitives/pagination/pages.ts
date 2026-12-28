/** An entry of the pagination bar: a page number, or a gap standing for hidden pages. */
export type PageItem = number | 'start-ellipsis' | 'end-ellipsis';

/** Options of `getPageItems`. */
export type PageItemsOptions = {
	/** Page currently shown, starting at 1. */
	page: number;
	/** Total number of pages. */
	pageCount: number;
	/** Pages kept on each side of the current one. */
	siblingCount: number;
	/** Pages always kept at the start and at the end. */
	boundaryCount: number;
	/** Keeps gaps where pages are hidden; without them the bar slides over the pages instead. */
	showEllipsis: boolean;
};

/**
 * Lists the entries of a pagination bar: the boundary pages, the current page with its siblings,
 * and gaps for the rest. The list keeps the same length while the page changes, with or without gaps.
 *
 * @param options - Current page, page count, sibling count, boundary count and gap visibility.
 */
export function getPageItems(options: PageItemsOptions): PageItem[] {
	const total = toCount(options.pageCount);
	const siblings = toCount(options.siblingCount);
	const boundary = toCount(options.boundaryCount);
	const page = toPage(options.page, total);

	if (!options.showEllipsis) return getSlidingItems({ page, total, siblings, boundary });

	const startPages = range(1, Math.min(boundary, total));
	const endPages = range(Math.max(total - boundary + 1, boundary + 1), total);

	const windowStartLimit = total - boundary - siblings * 2 - 1;
	const windowStart = Math.max(Math.min(page - siblings, windowStartLimit), boundary + 2);
	const windowEndLimit = endPages.length > 0 ? endPages[0] - 2 : total - 1;
	const windowEnd = Math.min(
		Math.max(page + siblings, boundary + siblings * 2 + 2),
		windowEndLimit
	);

	return [
		...startPages,
		...startGap({ windowStart, boundary, total }),
		...range(windowStart, windowEnd),
		...endGap({ windowEnd, boundary, total }),
		...endPages
	];
}

/** Lists a window of pages that keeps its size at the edges, with no gap entries. */
function getSlidingItems(options: {
	page: number;
	total: number;
	siblings: number;
	boundary: number;
}): PageItem[] {
	const { page, total, siblings, boundary } = options;
	const windowSize = siblings * 2 + 1;
	if (total <= windowSize + boundary * 2) return range(1, total);

	const firstStart = boundary + 1;
	const lastStart = total - boundary - windowSize + 1;
	const windowStart = Math.min(Math.max(page - siblings, firstStart), lastStart);
	const windowEnd = windowStart + windowSize - 1;

	return [
		...range(1, boundary),
		...range(windowStart, windowEnd),
		...range(total - boundary + 1, total)
	];
}

/** Gap, or the single page standing in for it, between the start pages and the window. */
function startGap(edges: { windowStart: number; boundary: number; total: number }): PageItem[] {
	const { windowStart, boundary, total } = edges;
	if (windowStart > boundary + 2) return ['start-ellipsis'];
	if (boundary + 1 < total - boundary) return [boundary + 1];
	return [];
}

/** Gap, or the single page standing in for it, between the window and the end pages. */
function endGap(edges: { windowEnd: number; boundary: number; total: number }): PageItem[] {
	const { windowEnd, boundary, total } = edges;
	if (windowEnd < total - boundary - 1) return ['end-ellipsis'];
	if (total - boundary > boundary) return [total - boundary];
	return [];
}

/**
 * Turns a count into a whole number of at least zero.
 *
 * @param value - Count to normalise; `NaN` counts as zero.
 */
export function toCount(value: number): number {
	return Math.max(0, Math.floor(value) || 0);
}

/**
 * Turns a requested page into a page of the range.
 *
 * @param page - Requested page; a fraction is rounded down and `NaN` gives the first page.
 * @param pageCount - Total number of pages.
 */
export function toPage(page: number, pageCount: number): number {
	const atLeastFirst = Math.max(toCount(page), 1);
	return Math.min(atLeastFirst, Math.max(toCount(pageCount), 1));
}

/** Lists the integers from `from` to `to`, both included. */
function range(from: number, to: number): number[] {
	return Array.from({ length: Math.max(0, to - from + 1) }, (_, index) => from + index);
}
