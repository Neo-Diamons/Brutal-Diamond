const letters = new Intl.Segmenter();

function firstLetter(word: string): string {
	const [first] = letters.segment(word);
	return first.segment;
}

/**
 * Builds the letters shown in place of a picture: the first letter of the first and of the last word,
 * each kept whole with its accents.
 *
 * @param name - Full name of the person or entity.
 * @returns Up to two upper-case letters, empty when the name has no word.
 */
export function getInitials(name: string): string {
	const words = name.trim().split(/\s+/).filter(Boolean);
	if (words.length === 0) return '';

	const first = firstLetter(words[0]);
	const last = words.length > 1 ? firstLetter(words[words.length - 1]) : '';

	return `${first}${last}`.toUpperCase();
}
