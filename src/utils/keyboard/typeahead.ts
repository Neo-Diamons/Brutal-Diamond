import { fold } from '#lib/utils/text';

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

/** Time, in milliseconds, after which typed characters start a new search. */
export const TYPEAHEAD_DELAY = 500;

/** Typed characters of a list, which turn into the item to land on. */
export type Typeahead = {
	/** Whether a character was typed recently enough for a space to belong to the search. */
	readonly isTyping: boolean;
	/**
	 * Adds a typed character and finds the item to land on.
	 *
	 * @param char - Character that was typed.
	 * @param entries - Enabled items, in display order.
	 * @param active - Value of the item currently highlighted.
	 * @returns The value to highlight, or `undefined` when nothing starts with what was typed.
	 */
	type(char: string, entries: TypeaheadEntry[], active: string | undefined): string | undefined;
};

/** Creates the state of a typeahead: the characters typed within the delay and their timing. */
export function createTypeahead(): Typeahead {
	let typed = '';
	let matched = false;
	let lastTypedAt = 0;

	return {
		get isTyping() {
			return typed !== '' && Date.now() - lastTypedAt <= TYPEAHEAD_DELAY;
		},
		type(char, entries, active) {
			const now = Date.now();
			const isFresh = now - lastTypedAt > TYPEAHEAD_DELAY;
			if (isFresh) matched = false;
			typed = (isFresh ? '' : typed) + char;
			lastTypedAt = now;

			let match = findTypeaheadMatch(entries, typed, active);
			if (match === undefined && matched && typed !== char) {
				typed = char;
				match = findTypeaheadMatch(entries, typed, active);
			}
			matched = match !== undefined;

			return match;
		}
	};
}
