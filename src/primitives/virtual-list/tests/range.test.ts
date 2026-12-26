import { describe, expect, it } from 'vitest';

import {
	offsetsOf,
	rangeFromOffsets,
	reservedSize,
	visibleRange
} from '#lib/primitives/virtual-list/range';

const base = { viewport: 300, stride: 100, count: 1000, overscan: 2 };

describe('visibleRange', () => {
	it('mounts the viewport and an overscan at the top of the list', () => {
		expect(visibleRange({ ...base, offset: 0 })).toEqual({ start: 0, end: 5 });
	});

	it('follows the scroll position', () => {
		expect(visibleRange({ ...base, offset: -5000 })).toEqual({ start: 48, end: 55 });
	});

	it('keeps the slice small at the end of the list', () => {
		expect(visibleRange({ ...base, offset: -99000 })).toEqual({ start: 988, end: 995 });
	});

	it('mounts nothing for an empty list', () => {
		expect(visibleRange({ ...base, offset: 0, count: 0 })).toEqual({ start: 0, end: 0 });
	});

	it('mounts nothing for an unusable stride', () => {
		expect(visibleRange({ ...base, offset: 0, stride: 0 })).toEqual({ start: 0, end: 0 });
	});

	it('keeps an empty slice when the list is far below the viewport', () => {
		const range = visibleRange({ ...base, offset: 100000 });

		expect(range.end - range.start).toBeLessThanOrEqual(2);
		expect(range.start).toBe(0);
	});
});

describe('reservedSize', () => {
	const input = { count: 100, estimate: '4rem' };

	it('reserves nothing without hidden items', () => {
		expect(reservedSize({ ...input, hidden: 0, stride: 80 })).toBe('0px');
	});

	it('reserves a gap-only estimate when nothing is known', () => {
		expect(reservedSize({ hidden: 10, count: 100 })).toBe('calc(10 * (0px + var(--list-gap)))');
	});

	it('uses the measured stride', () => {
		expect(reservedSize({ ...input, hidden: 10, stride: 80 })).toBe('800px');
	});

	it('falls back to the estimate before measuring', () => {
		expect(reservedSize({ ...input, hidden: 10 })).toBe('calc(10 * (4rem + var(--list-gap)))');
	});

	it('shares the full height between the items', () => {
		expect(reservedSize({ ...input, hidden: 10, stride: 80, height: '50rem' })).toBe(
			'calc(50rem * 10 / 100)'
		);
	});
});

describe('rangeFromOffsets', () => {
	const sizes = [100, 20, 20, 300, 20, 20, 20, 500];
	const tops = offsetsOf(sizes, 10);
	const view = { viewport: 100, overscan: 0 };

	it('stacks the items with their gaps', () => {
		expect(tops).toEqual([0, 110, 140, 170, 480, 510, 540, 570, 1080]);
	});

	it('mounts what the viewport shows at the top', () => {
		expect(rangeFromOffsets(tops, { ...view, offset: 0 })).toEqual({ start: 0, end: 1 });
	});

	it('follows uneven heights while scrolling', () => {
		expect(rangeFromOffsets(tops, { ...view, offset: -150 })).toEqual({ start: 2, end: 4 });
		expect(rangeFromOffsets(tops, { ...view, offset: -400 })).toEqual({ start: 3, end: 5 });
	});

	it('adds the overscan and stays inside the list', () => {
		expect(rangeFromOffsets(tops, { viewport: 100, overscan: 2, offset: -5000 })).toEqual({
			start: 5,
			end: 8
		});
	});

	it('mounts nothing for an empty list', () => {
		expect(rangeFromOffsets([0], { ...view, offset: 0 })).toEqual({ start: 0, end: 0 });
	});
});

describe('visibleRange edge cases', () => {
	it('mounts only down to the viewport bottom and the overscan for a list that starts below the top', () => {
		expect(visibleRange({ ...base, offset: 150 })).toEqual({ start: 0, end: 4 });
	});

	it('mounts nothing past a list lower than the viewport plus overscan', () => {
		expect(visibleRange({ ...base, offset: 10000, overscan: 0 })).toEqual({ start: 0, end: 0 });
	});

	it('mounts exactly the visible items without overscan', () => {
		expect(visibleRange({ ...base, offset: -250, overscan: 0 })).toEqual({ start: 2, end: 6 });
	});

	it('rounds fractional strides outwards', () => {
		const { start, end } = visibleRange({ ...base, stride: 33.3, offset: -100, overscan: 0 });

		expect(start).toBe(3);
		expect(end).toBe(13);
	});

	it('mounts nothing for a negative stride or count', () => {
		expect(visibleRange({ ...base, offset: 0, stride: -10 })).toEqual({ start: 0, end: 0 });
		expect(visibleRange({ ...base, offset: 0, count: -1 })).toEqual({ start: 0, end: 0 });
	});

	it('mounts the whole list when it is shorter than the window', () => {
		expect(visibleRange({ ...base, offset: 0, count: 3 })).toEqual({ start: 0, end: 3 });
	});

	it('mounts the last items once scrolled beyond the end', () => {
		const { start, end } = visibleRange({ ...base, offset: -1000000 });

		expect(start).toBe(1000);
		expect(end).toBe(1000);
	});
});

describe('reservedSize edge cases', () => {
	it('reserves nothing for a negative number of hidden items', () => {
		expect(reservedSize({ hidden: -3, count: 10, stride: 10 })).toBe('0px');
	});

	it('prefers the full height to the measured stride and the estimate', () => {
		expect(
			reservedSize({ hidden: 1, count: 4, stride: 80, estimate: '2rem', height: '8rem' })
		).toBe('calc(8rem * 1 / 4)');
	});

	it('uses a measured stride of zero rather than the estimate', () => {
		expect(reservedSize({ hidden: 5, count: 10, stride: 0, estimate: '2rem' })).toBe('0px');
	});
});

describe('offsetsOf', () => {
	it('starts at zero for an empty list', () => {
		expect(offsetsOf([], 8)).toEqual([0]);
	});

	it('adds the gap after every item, the last one included', () => {
		expect(offsetsOf([10, 20], 5)).toEqual([0, 15, 40]);
	});

	it('keeps items of no height at the same offset without a gap', () => {
		expect(offsetsOf([0, 0, 10], 0)).toEqual([0, 0, 0, 10]);
	});
});

describe('rangeFromOffsets edge cases', () => {
	const tops = offsetsOf([100, 100, 100, 100], 0);
	const view = { viewport: 150, overscan: 0 };

	it('mounts the first items for a list lower than the viewport top', () => {
		expect(rangeFromOffsets(tops, { ...view, offset: 50 })).toEqual({ start: 0, end: 2 });
	});

	it('mounts the last item once scrolled past the end', () => {
		expect(rangeFromOffsets(tops, { ...view, offset: -10000 })).toEqual({ start: 3, end: 4 });
	});

	it('mounts the one item of a single item list', () => {
		expect(rangeFromOffsets([0, 40], { ...view, offset: 0 })).toEqual({ start: 0, end: 1 });
	});

	it('mounts the item under the top edge of an empty viewport', () => {
		expect(rangeFromOffsets(tops, { viewport: 0, overscan: 0, offset: -150 })).toEqual({
			start: 1,
			end: 2
		});
	});

	it('mounts the item that starts exactly at the viewport top', () => {
		expect(rangeFromOffsets(tops, { ...view, offset: -100 }).start).toBe(1);
	});
});
