/**
 * Builds the letters shown in place of a picture: the first letter of the first and of the last word.
 *
 * @param name - Full name of the person or entity.
 * @returns Up to two upper-case letters, empty when the name has no word.
 */
export function getInitials(name: string): string {
	const words = name.trim().split(/\s+/).filter(Boolean);
	if (words.length === 0) return '';

	const first = Array.from(words[0])[0];
	const last = words.length > 1 ? Array.from(words[words.length - 1])[0] : '';

	return `${first}${last}`.toUpperCase();
}
