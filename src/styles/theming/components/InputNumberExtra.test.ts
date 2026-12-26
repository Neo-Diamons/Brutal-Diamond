import { page } from 'vitest/browser';
import { afterEach, describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';

import '#lib/styles/index.css';
import '#lib/testing/themes';
import { MODES, THEMES, setMode, setTheme } from '#lib/styles/theming/theme';
import InputNumber from '#lib/primitives/form/input-number/InputNumber.svelte';

afterEach(async () => {
	document.documentElement.removeAttribute('dir');
	await setMode('light');
	await setTheme('base');
});

const box = (element: Element) => element.getBoundingClientRect();

describe.each(THEMES.flatMap((theme) => MODES.map((mode) => [theme, mode] as const)))(
	'InputNumber layout in %s %s',
	(theme, mode) => {
		it('keeps the arrow column inside the border of the field', async () => {
			await setTheme(theme);
			await setMode(mode);
			render(InputNumber, { label: 'Qty', suffix: 'kg' });
			const field = page.getByRole('spinbutton', { name: 'Qty' }).element();
			const input = box(field);
			const edge = parseFloat(getComputedStyle(field).borderTopWidth);
			const column = box(page.getByRole('button', { name: 'Increase' }).element().parentElement!);

			expect(column.right).toBeCloseTo(input.right - edge, 1);
			expect(column.top).toBeCloseTo(input.top + edge, 1);
			expect(column.bottom).toBeCloseTo(input.bottom - edge, 1);
		});

		it('splits the column between two buttons that fill its inside', async () => {
			await setTheme(theme);
			await setMode(mode);
			render(InputNumber, { label: 'Qty' });
			const up = box(page.getByRole('button', { name: 'Increase' }).element());
			const down = box(page.getByRole('button', { name: 'Decrease' }).element());
			const column = box(page.getByRole('button', { name: 'Increase' }).element().parentElement!);

			expect(up.width).toBeCloseTo(down.width, 1);
			expect(up.bottom).toBeCloseTo(down.top, 1);
			expect(up.left).toBeGreaterThanOrEqual(column.left);
			expect(down.right).toBeLessThanOrEqual(column.right);
			expect(down.bottom - up.top).toBeGreaterThan(column.height - 12);
		});

		it('centres the arrow in its button', async () => {
			await setTheme(theme);
			await setMode(mode);
			render(InputNumber, { label: 'Qty' });
			const button = page.getByRole('button', { name: 'Increase' }).element();
			const glyph = box(button.querySelector('svg')!);
			const area = box(button);

			expect(glyph.left + glyph.width / 2).toBeCloseTo(area.left + area.width / 2, 0);
			expect(glyph.top + glyph.height / 2).toBeCloseTo(area.top + area.height / 2, 0);
		});
	}
);
