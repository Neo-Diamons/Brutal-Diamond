/**
 * Finds the item an arrow or edge key moves to, wrapping around the ends.
 *
 * @param key - Value of `KeyboardEvent.key`.
 * @param current - Index of the focused item, or `-1` when none is.
 * @param count - Number of enabled items.
 * @returns The index to focus, or `undefined` when the key does not navigate.
 */
export function targetIndex(key: string, current: number, count: number): number | undefined {
	if (count === 0) return undefined;

	const last = count - 1;
	if (key === 'Home') return 0;
	if (key === 'End') return last;
	if (key === 'ArrowDown') return current >= last ? 0 : current + 1;
	if (key === 'ArrowUp') return current <= 0 ? last : current - 1;

	return undefined;
}
