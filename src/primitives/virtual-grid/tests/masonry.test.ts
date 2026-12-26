import { describe, expect, it } from 'vitest';

import {
	columnsOf,
	layoutGrid,
	layoutMasonry,
	placementsBetween,
	uniformHeight,
	uniformPlacementsBetween
} from '#lib/primitives/virtual-grid/masonry';

describe('layoutMasonry', () => {
	it('fills the shortest column first', () => {
		const layout = layoutMasonry([100, 50, 50, 50], 2, 10);

		expect(layout.placements.map(({ column }) => column)).toEqual([0, 1, 1, 0]);
		expect(layout.placements.map(({ top }) => top)).toEqual([0, 0, 60, 110]);
	});

	it('measures the tallest column without a trailing gap', () => {
		const layout = layoutMasonry([100, 50, 50, 50], 2, 10);

		expect(layout.height).toBe(160);
	});

	it('has no height for an empty list', () => {
		expect(layoutMasonry([], 3, 10).height).toBe(0);
	});

	it('uses at least one column', () => {
		const layout = layoutMasonry([10, 10], 0, 0);

		expect(layout.placements.map(({ column }) => column)).toEqual([0, 0]);
	});
});

describe('placementsBetween', () => {
	const layout = layoutMasonry(
		Array.from({ length: 12 }, () => 100),
		3,
		0
	);

	it('lists the items touching the band, in order', () => {
		const found = placementsBetween(layout, 150, 250);

		expect(found.map(({ index }) => index)).toEqual([3, 4, 5, 6, 7, 8]);
	});

	it('includes an item that straddles the top edge', () => {
		const found = placementsBetween(layout, 50, 60);

		expect(found.map(({ index }) => index)).toEqual([0, 1, 2]);
	});

	it('finds nothing past the end', () => {
		expect(placementsBetween(layout, 5000, 6000)).toEqual([]);
	});
});

describe('layoutGrid', () => {
	const cards = (count: number, height = 100) => Array.from({ length: count }, () => ({ height }));
	const header = { height: 30, full: true };

	it('fills rows left to right', () => {
		const layout = layoutGrid(cards(5), 3, 10, 'rows');

		expect(layout.placements.map(({ column }) => column)).toEqual([0, 1, 2, 0, 1]);
		expect(layout.placements.map(({ top }) => top)).toEqual([0, 0, 0, 110, 110]);
		expect(layout.height).toBe(210);
	});

	it('makes a row as tall as its tallest item', () => {
		const layout = layoutGrid([{ height: 50 }, { height: 80 }, { height: 20 }], 2, 0, 'rows');

		expect(layout.placements.map(({ top }) => top)).toEqual([0, 0, 80]);
	});

	it('closes the row for a full width item and starts a new one after it', () => {
		const layout = layoutGrid([...cards(2), header, ...cards(3)], 3, 10, 'rows');

		expect(layout.placements.map(({ top }) => top)).toEqual([0, 0, 110, 150, 150, 150]);
		expect(layout.placements[2]).toMatchObject({ column: 0, full: true });
		expect(layout.height).toBe(250);
	});

	it('starts with a full width item', () => {
		const layout = layoutGrid([header, ...cards(1)], 2, 10, 'rows');

		expect(layout.placements.map(({ top }) => top)).toEqual([0, 40]);
	});

	it('places a full width item below every masonry column', () => {
		const layout = layoutGrid([{ height: 100 }, { height: 40 }, header, { height: 10 }], 2, 10);

		expect(layout.placements.map(({ top }) => top)).toEqual([0, 0, 110, 150]);
		expect(layout.placements[2].full).toBe(true);
	});

	it('finds a full width item between rows when scrolling', () => {
		const layout = layoutGrid([...cards(3), header, ...cards(3)], 3, 0, 'rows');

		expect(placementsBetween(layout, 105, 120).map(({ index }) => index)).toEqual([3]);
	});

	it('has no height for an empty list', () => {
		expect(layoutGrid([], 3, 10, 'rows').height).toBe(0);
	});
});

describe('uniformHeight', () => {
	it('stacks the rows with a gap between them', () => {
		expect(uniformHeight(7, 3, 100, 10)).toBe(3 * 100 + 2 * 10);
	});

	it('has no height without items', () => {
		expect(uniformHeight(0, 3, 100, 10)).toBe(0);
	});
});

describe('uniformPlacementsBetween', () => {
	it('matches the full layout for the same band', () => {
		const heights = Array.from({ length: 50 }, () => 80);
		const full = placementsBetween(
			layoutGrid(
				heights.map((height) => ({ height })),
				4,
				10,
				'rows'
			),
			300,
			700
		);

		expect(uniformPlacementsBetween(50, 4, 80, 10, 300, 700)).toEqual(full);
	});

	it('stops at the last, partly filled row', () => {
		const found = uniformPlacementsBetween(5, 3, 50, 0, 0, 1000);

		expect(found.map(({ index }) => index)).toEqual([0, 1, 2, 3, 4]);
	});

	it('returns nothing without items or height', () => {
		expect(uniformPlacementsBetween(0, 3, 50, 0, 0, 100)).toEqual([]);
		expect(uniformPlacementsBetween(10, 3, 0, 0, 0, 100)).toEqual([]);
	});

	it('handles a huge list', () => {
		const found = uniformPlacementsBetween(10_000_000, 4, 100, 10, 5_000_000, 5_000_500);

		expect(found.length).toBeLessThan(40);
		expect(found[0].top + found[0].height).toBeGreaterThan(5_000_000);
	});
});

describe('layoutGrid edge cases', () => {
	it('puts a tie in the first column', () => {
		const { placements } = layoutGrid([{ height: 10 }, { height: 10 }], 3, 0);

		expect(placements.map(({ column }) => column)).toEqual([0, 1]);
	});

	it('floors a fractional column count and uses one for zero or less', () => {
		const heights = [{ height: 10 }, { height: 10 }, { height: 10 }];

		expect(layoutGrid(heights, 2.9, 0).columns).toHaveLength(2);
		expect(layoutGrid(heights, 0, 0).columns).toHaveLength(1);
		expect(layoutGrid(heights, -4, 0).columns).toHaveLength(1);
	});

	it('leaves columns empty when there are fewer items than columns', () => {
		const layout = layoutGrid([{ height: 30 }], 4, 8, 'rows');

		expect(layout.columns.map((column) => column.length)).toEqual([1, 0, 0, 0]);
		expect(layout.height).toBe(30);
	});

	it('stacks consecutive full width items with a gap between them', () => {
		const rows = layoutGrid(
			[
				{ height: 20, full: true },
				{ height: 30, full: true }
			],
			3,
			10,
			'rows'
		);
		const masonry = layoutGrid(
			[
				{ height: 20, full: true },
				{ height: 30, full: true }
			],
			3,
			10
		);

		expect(rows.placements.map(({ top }) => top)).toEqual([0, 30]);
		expect(masonry.placements.map(({ top }) => top)).toEqual([0, 30]);
		expect(rows.height).toBe(60);
		expect(masonry.height).toBe(60);
	});

	it('ends on a full width item without a trailing gap', () => {
		const layout = layoutGrid([{ height: 10 }, { height: 25, full: true }], 2, 5, 'rows');

		expect(layout.placements[1].top).toBe(15);
		expect(layout.height).toBe(40);
	});

	it('marks which items take the whole width', () => {
		const { placements } = layoutGrid([{ height: 5, full: true }, { height: 5 }], 2, 0);

		expect(placements.map(({ full }) => full)).toEqual([true, false]);
	});

	it('keeps items of no height in the layout', () => {
		const layout = layoutGrid([{ height: 0 }, { height: 0 }], 2, 0);

		expect(layout.placements).toHaveLength(2);
		expect(layout.height).toBe(0);
	});

	it('starts masonry columns level after a full width item', () => {
		const layout = layoutGrid(
			[{ height: 100 }, { height: 10 }, { height: 20, full: true }, { height: 5 }, { height: 5 }],
			2,
			0
		);

		expect(layout.placements[3].top).toBe(120);
		expect(layout.placements[4].top).toBe(120);
		expect(layout.placements[3].column).toBe(0);
		expect(layout.placements[4].column).toBe(1);
	});
});

describe('placementsBetween edge cases', () => {
	const layout = layoutMasonry(
		Array.from({ length: 6 }, () => 100),
		2,
		0
	);

	it('finds nothing in an empty layout', () => {
		expect(placementsBetween(layoutMasonry([], 2, 0), 0, 500)).toEqual([]);
	});

	it('finds the items under a band of no height, and nothing for an inverted one', () => {
		expect(placementsBetween(layout, 150, 150).map(({ index }) => index)).toEqual([2, 3]);
		expect(placementsBetween(layout, 250, 50)).toEqual([]);
	});

	it('leaves out an item that starts exactly at the bottom of the band', () => {
		expect(placementsBetween(layout, 0, 100).map(({ index }) => index)).toEqual([0, 1]);
	});

	it('leaves out an item that ends exactly at the top of the band', () => {
		expect(placementsBetween(layout, 100, 150).map(({ index }) => index)).toEqual([2, 3]);
	});

	it('finds everything for a band around the whole grid', () => {
		expect(placementsBetween(layout, -1000, 10000)).toHaveLength(6);
	});
});

describe('uniformHeight edge cases', () => {
	it('is one row high for fewer items than columns', () => {
		expect(uniformHeight(2, 5, 40, 10)).toBe(40);
	});

	it('uses one column for zero or fractional counts', () => {
		expect(uniformHeight(3, 0, 10, 0)).toBe(30);
		expect(uniformHeight(4, 2.9, 10, 0)).toBe(20);
	});

	it('has no height for a negative count', () => {
		expect(uniformHeight(-5, 2, 10, 4)).toBe(0);
	});
});

describe('uniformPlacementsBetween edge cases', () => {
	it('finds nothing for a band past the last row', () => {
		expect(uniformPlacementsBetween(10, 2, 100, 0, 5000, 6000)).toEqual([]);
	});

	it('finds the first rows for a band that starts above the grid', () => {
		const found = uniformPlacementsBetween(10, 2, 100, 0, -500, 150);

		expect(found.map(({ index }) => index)).toEqual([0, 1, 2, 3]);
	});

	it('finds the row under a band of no height, and nothing for an inverted one', () => {
		const found = uniformPlacementsBetween(10, 2, 100, 0, 150, 150);

		expect(found.map(({ index }) => index)).toEqual([2, 3]);
		expect(uniformPlacementsBetween(10, 2, 100, 0, 400, 100)).toEqual([]);
	});

	it('leaves out the row that starts at the bottom of the band, and the one that ends at its top', () => {
		const found = uniformPlacementsBetween(8, 2, 100, 0, 100, 200);

		expect(found.map(({ index }) => index)).toEqual([2, 3]);
	});

	it('counts the gap in the position of every row', () => {
		const found = uniformPlacementsBetween(6, 3, 50, 10, 0, 1000);

		expect(found.map(({ top }) => top)).toEqual([0, 0, 0, 60, 60, 60]);
	});

	it('uses one column for a count of zero', () => {
		const found = uniformPlacementsBetween(3, 0, 10, 0, 0, 100);

		expect(found.map(({ column }) => column)).toEqual([0, 0, 0]);
	});

	it('finds nothing for cells of no height and no gap', () => {
		expect(uniformPlacementsBetween(5, 2, 0, 0, 0, 100)).toEqual([]);
	});
});

describe('columnsOf', () => {
	it('rounds down', () => {
		expect(columnsOf(3.9)).toBe(3);
	});

	it.each([0, -2, 0.9, Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY])(
		'falls back to one column for %s',
		(requested) => {
			expect(columnsOf(requested)).toBe(1);
		}
	);

	it('lets layoutGrid and the uniform helpers survive an unusable count', () => {
		expect(layoutGrid([{ height: 10 }], Number.NaN, 0).columns).toHaveLength(1);
		expect(uniformHeight(3, Number.NaN, 10, 0)).toBe(30);
		expect(uniformPlacementsBetween(3, Number.POSITIVE_INFINITY, 10, 0, 0, 100)).toHaveLength(3);
	});
});
