import { page } from 'vitest/browser';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';

import '#lib/styles/index.css';
import '#lib/styles/theming/modes/dark.css';
import Separator from '#lib/primitives/separator/Separator.svelte';

const separator = () => page.getByRole('separator');

describe('Separator', () => {
	it('is a horizontal separator by default', async () => {
		render(Separator);

		await expect.element(separator()).toHaveAttribute('aria-orientation', 'horizontal');
	});

	it('can be vertical', async () => {
		render(Separator, { orientation: 'vertical' });

		await expect.element(separator()).toHaveAttribute('aria-orientation', 'vertical');
	});

	it('is hidden from assistive technology when decorative', async () => {
		render(Separator, { decorative: true, 'data-testid': 'line' });

		await expect.element(separator()).not.toBeInTheDocument();
		await expect.element(page.getByTestId('line')).not.toHaveAttribute('aria-orientation');
	});

	it('merges a custom class and native attributes', async () => {
		render(Separator, { class: 'extra', id: 'divider' });

		await expect.element(separator()).toHaveClass('extra', 'separator');
		await expect.element(separator()).toHaveAttribute('id', 'divider');
	});

	it('lets a consumer restyle it through its token', async () => {
		render(Separator, { style: '--separator-border: 4px solid rgb(255, 0, 0)' });
		const style = getComputedStyle(separator().element());

		expect(style.borderTopWidth).toBe('4px');
		expect(style.borderTopColor).toBe('rgb(255, 0, 0)');
	});
});

describe('Separator layout', () => {
	it('spans the width of its parent when horizontal', async () => {
		render(Separator, { style: 'width: auto' });
		const box = separator().element().getBoundingClientRect();

		expect(box.width).toBeGreaterThan(100);
		expect(box.height).toBeLessThanOrEqual(8);
	});

	it('draws only a top border when horizontal', async () => {
		render(Separator);
		const style = getComputedStyle(separator().element());

		expect(parseFloat(style.borderTopWidth)).toBeGreaterThan(0);
		expect(parseFloat(style.borderLeftWidth)).toBe(0);
		expect(parseFloat(style.borderBottomWidth)).toBe(0);
	});

	it('draws only a side border when vertical', async () => {
		render(Separator, { orientation: 'vertical' });
		const style = getComputedStyle(separator().element());

		expect(parseFloat(style.borderLeftWidth)).toBeGreaterThan(0);
		expect(parseFloat(style.borderTopWidth)).toBe(0);
		expect(parseFloat(style.borderRightWidth)).toBe(0);
	});

	it('stretches to the height of a flex row when vertical', async () => {
		render(Separator, { orientation: 'vertical' });
		const container = separator().element().parentElement!;
		container.style.cssText = 'display: flex; height: 80px';

		expect(separator().element().getBoundingClientRect().height).toBe(80);
	});

	it('keeps its width in a squeezed flex row when vertical', async () => {
		render(Separator, { orientation: 'vertical' });
		const container = separator().element().parentElement!;
		container.style.cssText = 'display: flex; width: 20px';
		container.insertAdjacentHTML('beforeend', '<span style="flex: 1 1 100px">content</span>');

		expect(separator().element().getBoundingClientRect().width).toBeGreaterThan(0);
	});
});
