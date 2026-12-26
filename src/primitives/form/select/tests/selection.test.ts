import { describe, expect, it } from 'vitest';

import { joinLabels, toggleValue, toValues } from '#lib/primitives/form/select/selection';

describe('toValues', () => {
	it('lists nothing when no value is chosen', () => {
		expect(toValues(undefined)).toEqual([]);
	});

	it('wraps a single value', () => {
		expect(toValues('a')).toEqual(['a']);
	});

	it('drops duplicate values', () => {
		expect(toValues(['a', 'b', 'a'])).toEqual(['a', 'b']);
	});

	it('keeps several values as they are', () => {
		expect(toValues(['a', 'b'])).toEqual(['a', 'b']);
	});
});

describe('toggleValue', () => {
	it('appends a value that is not chosen yet', () => {
		expect(toggleValue(['a'], 'b')).toEqual(['a', 'b']);
	});

	it('removes a value that is already chosen', () => {
		expect(toggleValue(['a', 'b'], 'a')).toEqual(['b']);
	});

	it('leaves the original list untouched', () => {
		const values = ['a'];
		toggleValue(values, 'b');

		expect(values).toEqual(['a']);
	});
});

describe('joinLabels', () => {
	it('separates the labels with commas', () => {
		expect(joinLabels(['Fr', 'Be'])).toBe('Fr, Be');
	});
});
