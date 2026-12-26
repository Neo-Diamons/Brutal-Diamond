import { describe, expect, it } from 'vitest';

import { isInTriangle, safeTriangle } from '#lib/utils/overlay/safe-triangle';

const panel = new DOMRect(100, 0, 100, 100);

describe('isInTriangle', () => {
	const a = { x: 0, y: 0 };
	const b = { x: 10, y: 0 };
	const c = { x: 0, y: 10 };

	it('accepts points inside and on the edge', () => {
		expect(isInTriangle({ x: 2, y: 2 }, a, b, c)).toBe(true);
		expect(isInTriangle({ x: 5, y: 0 }, a, b, c)).toBe(true);
	});

	it('rejects points outside', () => {
		expect(isInTriangle({ x: 9, y: 9 }, a, b, c)).toBe(false);
	});
});

describe('safeTriangle', () => {
	it('covers the way from the trigger to a panel on its right', () => {
		const inside = safeTriangle({ x: 50, y: 50 }, panel);

		expect(inside(75, 50)).toBe(true);
		expect(inside(75, 80)).toBe(false);
		expect(inside(150, 90)).toBe(true);
	});

	it('covers the way to a panel on the left', () => {
		const inside = safeTriangle({ x: 250, y: 50 }, panel);

		expect(inside(225, 50)).toBe(true);
		expect(inside(225, 5)).toBe(false);
	});
});
