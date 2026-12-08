import { describe, expect, it } from 'vitest';
import { targetIndex } from './keys';

describe('targetIndex', () => {
	it('moves down and wraps to the first item', () => {
		expect(targetIndex('ArrowDown', 0, 3)).toBe(1);
		expect(targetIndex('ArrowDown', 2, 3)).toBe(0);
	});

	it('moves up and wraps to the last item', () => {
		expect(targetIndex('ArrowUp', 2, 3)).toBe(1);
		expect(targetIndex('ArrowUp', 0, 3)).toBe(2);
	});

	it('starts from the edge when nothing is focused', () => {
		expect(targetIndex('ArrowDown', -1, 3)).toBe(0);
		expect(targetIndex('ArrowUp', -1, 3)).toBe(2);
	});

	it('jumps to the edges', () => {
		expect(targetIndex('Home', 2, 3)).toBe(0);
		expect(targetIndex('End', 0, 3)).toBe(2);
	});

	it('ignores other keys and empty menus', () => {
		expect(targetIndex('a', 0, 3)).toBeUndefined();
		expect(targetIndex('ArrowDown', -1, 0)).toBeUndefined();
	});
});
