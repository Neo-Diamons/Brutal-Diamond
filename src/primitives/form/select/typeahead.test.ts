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

	it('returns nothing for an empty search', () => {
		expect(findTypeaheadMatch(entries, '', 'fr')).toBeUndefined();
	});

	it('starts from the top when the active item is unknown', () => {
		expect(findTypeaheadMatch(entries, 'f', 'gone')).toBe('fr');
	});

	it('wraps around past the end of the list', () => {
		expect(findTypeaheadMatch(entries, 'ff', 'fi')).toBe('fr');
		expect(findTypeaheadMatch(entries, 'bb', 'be')).toBe('be');
	});

	it('returns nothing when there are no items', () => {
		expect(findTypeaheadMatch([], 'a', undefined)).toBeUndefined();
	});
});
