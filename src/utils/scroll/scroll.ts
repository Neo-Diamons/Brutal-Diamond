/** How a virtualised list finds, or provides, the element that scrolls it. */
export type ScrollRegionOptions = {
	/** Accessible name of the scroll region. Give it with `viewportHeight`. */
	label?: string;
	/** CSS height of a focusable scroll region rendered around the items, such as `'24rem'`. Without it, the nearest scrollable ancestor or the page scrolls. */
	viewportHeight?: string;
	/** Scrolling element that clips the items. Defaults to the region, else the nearest scrollable ancestor, else the page. */
	root?: HTMLElement;
};

/** How a virtualised list tells that its end is near, to load more items. */
export type ReachEndOptions = {
	/** Called once for each length of `items` when the end comes within `threshold` of the viewport, so it is called again after more items arrive while the end is still close. Never called for an empty list. */
	onreachend?: () => void;
	/** Distance in pixels from the end of the items at which `onreachend` is called. Defaults to `300`. */
	threshold?: number;
};

/** Where an element sits in its scroller. */
export type ScrollPosition = {
	/** Distance from the top of the scroller's viewport to the top of the element, negative once scrolled past it. */
	offset: number;
	/** Height of the scroller's viewport. */
	viewport: number;
};

/**
 * Parses a computed CSS length in pixels, such as `12px`, treating `normal` and `auto` as `0`.
 *
 * @param value - Computed value of a length property.
 */
export function pixels(value: string): number {
	return Number.parseFloat(value) || 0;
}

/**
 * Finds the nearest ancestor that scrolls vertically.
 *
 * @param element - Element whose ancestors are searched.
 */
export function scrollParent(element: HTMLElement): HTMLElement | undefined {
	for (let node = element.parentElement; node; node = node.parentElement) {
		if (/auto|scroll/.test(getComputedStyle(node).overflowY)) return node;
	}
}

/**
 * Measures where an element sits in its scroller, or in the page without one.
 *
 * @param element - Element to locate.
 * @param scroller - Scrolling ancestor, or `undefined` for the page.
 */
export function scrollPosition(
	element: HTMLElement,
	scroller: HTMLElement | undefined
): ScrollPosition {
	const viewportTop = scroller ? scroller.getBoundingClientRect().top : 0;
	const viewport = scroller ? scroller.clientHeight : window.innerHeight;
	const offset = element.getBoundingClientRect().top - viewportTop;

	return { offset, viewport };
}

/**
 * Calls back when the scroller scrolls or when the element or the scroller changes size, and once
 * right away. Size changes are handled on the next frame, so the callback may resize the element.
 *
 * @param element - Element to watch.
 * @param scroller - Scrolling ancestor, or `undefined` for the page.
 * @param callback - Called each time the position or a size may have changed.
 * @returns A function that stops watching.
 */
export function trackScroll(
	element: HTMLElement,
	scroller: HTMLElement | undefined,
	callback: () => void
): () => void {
	const target: HTMLElement | Window = scroller ?? window;
	let frame = 0;

	const sizes = new ResizeObserver(() => {
		cancelAnimationFrame(frame);
		frame = requestAnimationFrame(callback);
	});
	sizes.observe(element);
	if (scroller) sizes.observe(scroller);
	target.addEventListener('scroll', callback, { passive: true });
	callback();

	return () => {
		target.removeEventListener('scroll', callback);
		cancelAnimationFrame(frame);
		sizes.disconnect();
	};
}

/**
 * Measures how far the end of an element is below the bottom of its scroller's viewport, negative
 * once the end is inside it.
 *
 * @param element - Element to locate.
 * @param scroller - Scrolling ancestor, or `undefined` for the page.
 */
export function distanceToEnd(element: HTMLElement, scroller: HTMLElement | undefined): number {
	const { offset, viewport } = scrollPosition(element, scroller);
	return offset + element.getBoundingClientRect().height - viewport;
}

/**
 * Creates a function that tells whether the end must be reported now: once for each number of
 * items, so that a load still pending, or one that adds nothing, is not asked for again.
 */
export function endNotifier(): (near: boolean, count: number) => boolean {
	let notified = -1;

	return (near, count) => {
		if (!near || count === 0 || count === notified) return false;
		notified = count;
		return true;
	};
}
