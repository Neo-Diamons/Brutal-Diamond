/**
 * Converts a CSS time such as `0.3s` or `150ms` to milliseconds.
 *
 * @param value - CSS time value, possibly padded with spaces.
 */
export function parseCssTime(value: string): number {
	const text = value.trim();
	const amount = Number.parseFloat(text);
	if (Number.isNaN(amount)) return 0;

	const isSeconds = text.endsWith('s') && !text.endsWith('ms');
	return isSeconds ? amount * 1000 : amount;
}

/** Options of `playExit`. */
export type PlayExitOptions = {
	/** Scale (one factor, or an `x y` pair) the copy shrinks to while it fades out. Defaults to `1`. */
	scale?: number | string;
};

/**
 * Fades out a copy of a popover that is about to close, so the exit shows in browsers that cannot
 * transition an element out of the top layer. Call it from `beforetoggle`, while the element is
 * still shown. A popover closed while it is still scaling in keeps its full size, so its content
 * does not wrap again. The copy is on screen in the same task that closes the popover, so no frame is ever
 * empty, and it is lifted into the top layer right after so it stays above the page. Does nothing
 * when `--duration-overlay` is zero, as with reduced motion.
 *
 * @param element - The popover element that is closing.
 * @param options - Scale the copy shrinks to.
 */
export function playExit(element: HTMLElement, options: PlayExitOptions = {}): void {
	const { scale = 1 } = options;
	const styles = getComputedStyle(element);
	const duration = parseCssTime(styles.getPropertyValue('--duration-overlay'));
	if (duration <= 0) return;

	const parent = element.parentElement;
	if (!parent) return;

	const { rect, from } = measure(element, styles);
	const copy = makeCopy(element, rect, styles.display);
	parent.append(copy);

	const place = placeOver(copy, rect);
	const animation = copy.animate(
		[
			{ opacity: 1, transform: from },
			{ opacity: 0, transform: `scale(${String(scale).trim().split(/\s+/).join(', ')})` }
		],
		{ duration, easing: 'ease' }
	);
	const remove = (): void => copy.remove();
	animation.addEventListener('finish', remove);
	animation.addEventListener('cancel', remove);

	setTimeout(() => liftToTopLayer(copy, rect, place));
}

/**
 * Rectangle the popover takes without its current scale, and that scale as a `transform` value, so
 * a copy starts from what is on screen while being laid out at full size.
 *
 * @param element - The popover element that is closing.
 * @param styles - Computed style of the popover.
 */
function measure(element: HTMLElement, styles: CSSStyleDeclaration) {
	const shown = element.getBoundingClientRect();
	const { a, d } = new DOMMatrix(styles.transform);
	if (a === 1 && d === 1) return { rect: shown, from: 'none' };

	const [originX, originY] = styles.transformOrigin.split(' ').map(parseFloat);
	const rect = new DOMRect(
		shown.left - originX * (1 - a),
		shown.top - originY * (1 - d),
		shown.width / a,
		shown.height / d
	);

	return { rect, from: `scale(${a}, ${d})` };
}

/** Position of the copy, in pixels from the viewport. */
type Place = {
	/** Distance from the left edge. */
	left: number;
	/** Distance from the top edge. */
	top: number;
};

/**
 * Builds an inert, hidden-from-assistive-tech copy of the popover, fixed over its rectangle.
 *
 * @param element - The popover element to copy.
 * @param rect - Rectangle of the popover on screen.
 * @param display - Display value of the popover while it is open.
 */
function makeCopy(element: HTMLElement, rect: DOMRect, display: string): HTMLElement {
	const copy = element.cloneNode(true) as HTMLElement;
	copy.removeAttribute('popover');
	copy.removeAttribute('id');
	copy.setAttribute('data-exit-copy', '');
	copy.setAttribute('aria-hidden', 'true');
	copy.setAttribute('inert', '');
	copy.querySelectorAll('[id]').forEach((node) => node.removeAttribute('id'));

	copy.style.cssText = [
		'position: fixed',
		'inset: auto',
		`top: ${rect.top}px`,
		`left: ${rect.left}px`,
		`width: ${rect.width}px`,
		`height: ${rect.height}px`,
		'margin: 0',
		'box-sizing: border-box',
		'position-area: none',
		'position-anchor: none',
		'pointer-events: none',
		`transform-origin: ${getComputedStyle(element).transformOrigin}`,
		'transition: none',
		'z-index: 2147483647',
		`display: ${display}`
	].join(';');

	return copy;
}

/**
 * Moves the copy so it lands exactly over the popover, even when an ancestor with a transform
 * has become the reference of its fixed position.
 *
 * @param copy - Copy that is already in the page.
 * @param rect - Rectangle of the popover on screen.
 */
function placeOver(copy: HTMLElement, rect: DOMRect): Place {
	const actual = copy.getBoundingClientRect();
	const place = {
		left: rect.left + (rect.left - actual.left),
		top: rect.top + (rect.top - actual.top)
	};

	copy.style.left = `${place.left}px`;
	copy.style.top = `${place.top}px`;

	return place;
}

/**
 * Promotes the copy to the top layer, where viewport coordinates are exact. Runs in its own task,
 * since a popover cannot be shown while the browser is still closing another one. When the browser
 * refuses, the copy simply stays where it is until it has faded out.
 *
 * @param copy - Copy that is fading out.
 * @param rect - Rectangle of the popover on screen.
 * @param place - Position the copy had to take outside the top layer.
 */
function liftToTopLayer(copy: HTMLElement, rect: DOMRect, place: Place): void {
	if (!copy.isConnected) return;

	copy.setAttribute('popover', 'manual');
	copy.style.left = `${rect.left}px`;
	copy.style.top = `${rect.top}px`;

	try {
		copy.showPopover();
	} catch {
		copy.removeAttribute('popover');
		copy.style.left = `${place.left}px`;
		copy.style.top = `${place.top}px`;
	}
}
