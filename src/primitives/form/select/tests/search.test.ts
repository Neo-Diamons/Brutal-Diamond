import { describe, expect, it } from 'vitest';

import { matchesQuery } from '#lib/primitives/form/select/search';

describe('matchesQuery', () => {
	it('matches everything when the query is blank', () => {
		expect(matchesQuery('France', '')).toBe(true);
		expect(matchesQuery('France', '   ')).toBe(true);
	});

	it('matches a part of the text, ignoring case', () => {
		expect(matchesQuery('Belgium', 'GIU')).toBe(true);
	});

	it('ignores accents on both sides', () => {
		expect(matchesQuery('Été', 'ete')).toBe(true);
		expect(matchesQuery('Ete', 'été')).toBe(true);
	});

	it('rejects text that does not contain the query', () => {
		expect(matchesQuery('France', 'xyz')).toBe(false);
	});
});
