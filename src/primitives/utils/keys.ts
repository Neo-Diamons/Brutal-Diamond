/** Options of `targetIndex`. */
export type TargetIndexOptions = {
	/** Axis the arrow keys move along. Defaults to `vertical`. */
	orientation?: 'horizontal' | 'vertical';
	/** Whether the text direction is right to left, which swaps the horizontal arrows. */
	rtl?: boolean;
};

/**
 * Finds the item an arrow or edge key moves to, wrapping around the ends.
 *
 * @param key - Value of `KeyboardEvent.key`.
 * @param current - Index of the focused item, or `-1` when none is.
 * @param count - Number of enabled items.
 * @param options - Axis and text direction of the list.
 * @returns The index to focus, or `undefined` when the key does not navigate.
 */
export function targetIndex(
	key: string,
	current: number,
	count: number,
	options: TargetIndexOptions = {}
): number | undefined {
	if (count === 0) return undefined;

	const { orientation = 'vertical', rtl = false } = options;
	const last = count - 1;
	if (key === 'Home') return 0;
	if (key === 'End') return last;

	const forward = orientation === 'vertical' ? 'ArrowDown' : rtl ? 'ArrowLeft' : 'ArrowRight';
	const backward = orientation === 'vertical' ? 'ArrowUp' : rtl ? 'ArrowRight' : 'ArrowLeft';
	if (key === forward) return current >= last ? 0 : current + 1;
	if (key === backward) return current <= 0 ? last : current - 1;

	return undefined;
}

/**
 * Tells whether a key press types a character, as opposed to a shortcut or a control key.
 *
 * @param event - Key press to inspect.
 */
export function isCharacterKey(event: KeyboardEvent): boolean {
	return event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey;
}

/**
 * Moves focus to the item an arrow or edge key leads to, and stops the browser from scrolling.
 * Does nothing for the other keys.
 *
 * @param event - Key press to react to.
 * @param items - Enabled items, in display order.
 * @param current - Index of the focused item, or `-1` when none is.
 * @param options - Axis and text direction of the list.
 * @returns The item that received focus, or `undefined` when the key does not navigate.
 */
export function moveFocus(
	event: KeyboardEvent,
	items: readonly HTMLElement[],
	current: number,
	options: TargetIndexOptions = {}
): HTMLElement | undefined {
	const index = targetIndex(event.key, current, items.length, options);
	if (index === undefined) return undefined;

	event.preventDefault();
	items[index].focus();

	return items[index];
}
