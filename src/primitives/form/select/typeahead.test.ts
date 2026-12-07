import { describe, expect, it } from 'vitest';

import { findTypeaheadMatch } from './typeahead';

const entries = [
	{ value: 'fr', label: 'France' },
	{ value: 'fi', label: 'Finland' },
	{ value: 'be', label: 'Belgium' },
	{ value: 'es', label: '\u00c9cosse' }
];

describe('findTypeaheadMatch', () => {
	it('finds the first item starting with the typed text, ignoring case', () => {
		expect(findTypeaheadMatch(entries, 'BE', undefined)).toBe('be');
	});

	it('narrows down as more characters are typed', () => {
		expect(findTypeaheadMatch(entries, 'fin', 'fr')).toBe('fi');
	});

	it('cycles through the items sharing a letter when it is repeated', () => {
		expect(findTypeaheadMatch(entries, 'f', 'fr')).toBe('fi');
		expect(findTypeaheadMatch(entries, 'ff', 'fi')).toBe('fr');
	});

	it('ignores accents', () => {
		expect(findTypeaheadMatch(entries, 'eco', undefined)).toBe('es');
	});

	it('returns nothing when no item matches', () => {
		expect(findTypeaheadMatch(entries, 'z', undefined)).toBeUndefined();
	});
});
