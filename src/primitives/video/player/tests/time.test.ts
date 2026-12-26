import { describe, expect, it } from 'vitest';

import { formatTime } from '#lib/primitives/video/player/time';

describe('formatTime', () => {
	it('formats seconds and minutes', () => {
		expect(formatTime(0)).toBe('0:00');
		expect(formatTime(7.9)).toBe('0:07');
		expect(formatTime(225)).toBe('3:45');
	});

	it('adds hours when needed', () => {
		expect(formatTime(3723)).toBe('1:02:03');
	});

	it('falls back to 0:00 for unusable numbers', () => {
		expect(formatTime(NaN)).toBe('0:00');
		expect(formatTime(Infinity)).toBe('0:00');
		expect(formatTime(-4)).toBe('0:00');
	});
});
