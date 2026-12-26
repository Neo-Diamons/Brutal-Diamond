import { describe, expect, it } from 'vitest';
import {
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
