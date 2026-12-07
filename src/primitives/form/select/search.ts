/**
 * Lowercases a text and strips its accents so that "Éte" matches "ete".
 *
 * @param text - Text to normalise.
 */
export function fold(text: string): string {
	return text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
}

/**
 * Tells whether an item's text matches what the user typed in the search field.
 *
 * @param text - Text of the item.
 * @param query - What the user typed. An empty query matches everything.
 */
export function matchesQuery(text: string, query: string): boolean {
	const needle = fold(query.trim());
	if (!needle) return true;

	return fold(text).includes(needle);
}
