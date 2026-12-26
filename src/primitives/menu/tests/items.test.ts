import { describe, expect, it } from 'vitest';

import { itemText, shortcutText } from '#lib/primitives/menu/items';

describe('shortcutText', () => {
	it('puts a plus between the characters of a shortcut written without one', () => {
		expect(shortcutText('⌘E')).toBe('⌘ + E');
		expect(shortcutText('⇧⌘Z')).toBe('⇧ + ⌘ + Z');
	});

	it('keeps a shortcut that already has plus signs', () => {
		expect(shortcutText('Ctrl+S')).toBe('Ctrl+S');
	});

	it('keeps a lone key', () => {
		expect(shortcutText('⌫')).toBe('⌫');
	});
});

describe('itemText', () => {
	it('reads the text of an item without a text wrapper', () => {
		const item = document.createElement('button');
		item.textContent = ' Plain ';

		expect(itemText(item)).toBe('Plain');
	});
});
