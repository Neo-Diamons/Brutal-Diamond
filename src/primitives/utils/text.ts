/**
 * Lowercases a text and strips its accents so that "Éte" matches "ete".
 *
 * @param text - Text to normalise.
 */
export function fold(text: string): string {
	return text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
}
