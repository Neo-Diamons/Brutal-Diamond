import { describe, expect, it } from 'vitest';

import { getPageItems } from '#lib/primitives/pagination/pages';

const items = (page: number, pageCount: number, siblingCount = 1, boundaryCount = 1) =>
	getPageItems({ page, pageCount, siblingCount, boundaryCount, showEllipsis: true });
const plain = (page: number, pageCount: number, siblingCount = 1, boundaryCount = 0) =>
	getPageItems({ page, pageCount, siblingCount, boundaryCount, showEllipsis: false });

describe('getPageItems', () => {
	it('lists every page when they all fit', () => {
		expect(items(1, 7)).toEqual([1, 2, 3, 4, 5, 6, 7]);
	});

	it('returns nothing without pages', () => {
		expect(items(1, 0)).toEqual([]);
	});

	it('hides the end of a long list near the start', () => {
		expect(items(1, 20)).toEqual([1, 2, 3, 4, 5, 'end-ellipsis', 20]);
		expect(items(4, 20)).toEqual([1, 2, 3, 4, 5, 'end-ellipsis', 20]);
	});

	it('hides the start of a long list near the end', () => {
		expect(items(20, 20)).toEqual([1, 'start-ellipsis', 16, 17, 18, 19, 20]);
	});

	it('hides both sides in the middle', () => {
		expect(items(10, 20)).toEqual([1, 'start-ellipsis', 9, 10, 11, 'end-ellipsis', 20]);
	});

	it('keeps the same length on every page', () => {
		const lengths = new Set(Array.from({ length: 20 }, (_, i) => items(i + 1, 20).length));
		expect(lengths).toEqual(new Set([7]));
	});

	it('widens the window with siblingCount', () => {
		expect(items(10, 30, 2)).toEqual([1, 'start-ellipsis', 8, 9, 10, 11, 12, 'end-ellipsis', 30]);
	});

	it('clamps a page outside the range', () => {
		expect(items(99, 20)).toEqual(items(20, 20));
		expect(items(-3, 20)).toEqual(items(1, 20));
	});

	it('keeps more pages at each edge with boundaryCount', () => {
		expect(items(10, 20, 1, 2)).toEqual([
			1,
			2,
			'start-ellipsis',
			9,
			10,
			11,
			'end-ellipsis',
			19,
			20
		]);
	});

	it('keeps no edge page with boundaryCount 0', () => {
		expect(items(10, 20, 1, 0)).toEqual(['start-ellipsis', 9, 10, 11, 'end-ellipsis']);
	});

	it('lists every page of a short list whatever the options', () => {
		expect(items(2, 3, 1, 1)).toEqual([1, 2, 3]);
		expect(items(1, 1)).toEqual([1]);
	});

	it.each([
		[10.5, 10],
		[0.5, 1],
		[NaN, 1],
		[Infinity, 20],
		[-Infinity, 1]
	])('treats page %s as page %s', (given, expected) => {
		expect(items(given, 20)).toEqual(items(expected, 20));
		expect(plain(given, 20)).toEqual(plain(expected, 20));
	});

	it('rounds a fractional page count down and lists nothing for NaN', () => {
		expect(items(5, 5.9)).toEqual([1, 2, 3, 4, 5]);
		expect(items(1, NaN)).toEqual([]);
	});

	describe('without gaps', () => {
		it('keeps the same number of pages on every page', () => {
			for (const [siblings, boundary] of [
				[1, 0],
				[2, 0],
				[1, 1],
				[0, 2]
			]) {
				const lengths = new Set(
					Array.from({ length: 40 }, (_, i) => plain(i + 1, 40, siblings, boundary).length)
				);
				expect(lengths).toEqual(new Set([siblings * 2 + 1 + boundary * 2]));
			}
		});

		it('slides the window and never adds a gap entry', () => {
			expect(plain(1, 40)).toEqual([1, 2, 3]);
			expect(plain(20, 40)).toEqual([19, 20, 21]);
			expect(plain(40, 40)).toEqual([38, 39, 40]);
		});

		it('keeps the boundary pages next to the window', () => {
			expect(plain(20, 40, 1, 1)).toEqual([1, 19, 20, 21, 40]);
			expect(plain(1, 40, 1, 1)).toEqual([1, 2, 3, 4, 40]);
		});

		it('lists every page of a short list', () => {
			expect(plain(2, 3)).toEqual([1, 2, 3]);
			expect(plain(1, 0)).toEqual([]);
		});
	});
});
