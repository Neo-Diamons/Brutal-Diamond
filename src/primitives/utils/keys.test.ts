import { describe, expect, it } from 'vitest';
import { isCharacterKey, targetIndex } from './keys';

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

	it('uses the horizontal arrows for horizontal lists', () => {
		const horizontal = { orientation: 'horizontal' } as const;
		expect(targetIndex('ArrowRight', 2, 3, horizontal)).toBe(0);
		expect(targetIndex('ArrowLeft', 0, 3, horizontal)).toBe(2);
		expect(targetIndex('ArrowDown', 0, 3, horizontal)).toBeUndefined();
	});

	it('swaps the horizontal arrows in right to left', () => {
		const options = { orientation: 'horizontal', rtl: true } as const;
		expect(targetIndex('ArrowLeft', 0, 3, options)).toBe(1);
		expect(targetIndex('ArrowRight', 0, 3, options)).toBe(2);
	});

	it('ignores the vertical arrows in horizontal lists but not Home and End', () => {
		expect(targetIndex('End', 0, 3, { orientation: 'horizontal' })).toBe(2);
	});
});

describe('isCharacterKey', () => {
	it('accepts printable keys', () => {
		expect(isCharacterKey(new KeyboardEvent('keydown', { key: 'a' }))).toBe(true);
	});

	it('rejects named keys and shortcuts', () => {
		expect(isCharacterKey(new KeyboardEvent('keydown', { key: 'Enter' }))).toBe(false);
		expect(isCharacterKey(new KeyboardEvent('keydown', { key: 'a', ctrlKey: true }))).toBe(false);
	});
});
