import { page } from 'vitest/browser';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { createRawSnippet } from 'svelte';

import '#lib/styles/index.css';
import Kbd from '#lib/primitives/kbd/Kbd.svelte';

const children = createRawSnippet(() => ({ render: () => '<span>⌘K</span>' }));
const kbd = () => page.getByTestId('kbd');

describe('Kbd', () => {
	it('renders its content in a kbd element', async () => {
		render(Kbd, { 'data-testid': 'kbd', children });

		await expect.element(kbd()).toHaveTextContent('⌘K');
		expect(kbd().element().tagName).toBe('KBD');
	});

	it('draws a key cap by default', async () => {
		render(Kbd, { 'data-testid': 'kbd', children });

		const style = getComputedStyle(kbd().element());
		expect(style.borderTopWidth).not.toBe('0px');
		expect(style.backgroundColor).not.toBe('rgba(0, 0, 0, 0)');
	});

	it('only sets the text in the plain variant', async () => {
		render(Kbd, { 'data-testid': 'kbd', variant: 'plain', children });

		const style = getComputedStyle(kbd().element());
		expect(style.borderTopWidth).toBe('0px');
		expect(style.backgroundColor).toBe('rgba(0, 0, 0, 0)');
	});

	it('keeps the attributes and classes it is given', async () => {
		render(Kbd, { 'data-testid': 'kbd', class: 'extra', 'aria-hidden': 'true', children });

		await expect.element(kbd()).toHaveClass('extra');
		await expect.element(kbd()).toHaveAttribute('aria-hidden', 'true');
	});

	it('gives every key cap the same height, whatever the glyph', async () => {
		const symbol = createRawSnippet(() => ({ render: () => '<span>⌘</span>' }));
		const letter = createRawSnippet(() => ({ render: () => '<span>K</span>' }));
		render(Kbd, { 'data-testid': 'symbol', children: symbol });
		render(Kbd, { 'data-testid': 'letter', children: letter });

		const sizeOf = (id: string) => {
			const box = page.getByTestId(id).element().getBoundingClientRect();
			return [box.width, box.height];
		};
		await expect.poll(() => sizeOf('symbol')).toEqual(sizeOf('letter'));
	});
});
