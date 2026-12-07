import { fold } from './search';

/** Item the typeahead can land on. */
export type TypeaheadEntry = {
	/** Value of the item. */
	value: string;
	/** Text of the item. */
	label: string;
};

/**
 * Finds the item a native `<select>` would jump to for the characters typed so far.
 *
 * @param entries - Enabled items, in display order.
 * @param typed - Characters typed within the typeahead delay.
 * @param active - Value of the item currently highlighted.
 * @returns The value to highlight, or `undefined` when nothing starts with what was typed.
 */
export function findTypeaheadMatch(
	entries: TypeaheadEntry[],
	typed: string,
	active: string | undefined
): string | undefined {
	const needle = fold(typed);
	if (!needle) return undefined;

	const isRepeat = [...needle].every((char) => char === needle[0]);
	const prefix = isRepeat ? needle[0] : needle;
	const current = entries.findIndex((entry) => entry.value === active);
	const start = current < 0 ? 0 : current + (isRepeat ? 1 : 0);
	const ordered = [...entries.slice(start), ...entries.slice(0, start)];
	const match = ordered.find((entry) => fold(entry.label).startsWith(prefix));

	return match?.value;
}
