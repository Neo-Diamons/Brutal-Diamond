import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
	createTypeahead,
	findTypeaheadMatch,
	TYPEAHEAD_DELAY
} from '#lib/utils/keyboard/typeahead';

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

describe('createTypeahead', () => {
	beforeEach(() => vi.useFakeTimers());
	afterEach(() => vi.useRealTimers());

	it('builds the search from characters typed within the delay', () => {
		const typeahead = createTypeahead();
		expect(typeahead.type('f', entries, undefined)).toBe('fr');
		expect(typeahead.type('i', entries, 'fr')).toBe('fi');
	});

	it('starts over once the delay has passed', () => {
		const typeahead = createTypeahead();
		typeahead.type('f', entries, undefined);
		vi.advanceTimersByTime(TYPEAHEAD_DELAY + 1);
		expect(typeahead.type('b', entries, 'fr')).toBe('be');
	});

	it('restarts from the last character when the search stops matching', () => {
		const typeahead = createTypeahead();
		typeahead.type('f', entries, undefined);
		expect(typeahead.type('b', entries, 'fr')).toBe('be');
	});

	it('knows whether a character was typed recently', () => {
		const typeahead = createTypeahead();
		expect(typeahead.isTyping).toBe(false);
		typeahead.type('f', entries, undefined);
		expect(typeahead.isTyping).toBe(true);
		vi.advanceTimersByTime(TYPEAHEAD_DELAY + 1);
		expect(typeahead.isTyping).toBe(false);
	});
});
