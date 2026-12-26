import { page } from 'vitest/browser';
import { afterEach, describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';

import '#lib/styles/index.css';
import { shadowOffset } from '#lib/testing/themes';
import { MODES, THEMES, setMode, setTheme } from '#lib/styles/theming/theme';
import Harness from '#lib/primitives/layout/tests/harness/Layout.test.svelte';

const rail = () => page.getByRole('navigation', { name: 'Sections' });
const sidebar = () => page.getByRole('navigation', { name: 'Navigation', exact: true });
const toggle = () => page.getByRole('button', { name: 'Toggle navigation' });
const collapsedSidebar = () => page.getByTestId('sidebar');

afterEach(async () => {
	await setTheme('base');
	await setMode(null);
});

describe.each(THEMES)('layout in the %s theme', (theme) => {
	describe.each(MODES)('%s mode', (mode) => {
		it('draws the rail and the sidebar', async () => {
			await setTheme(theme);
			await setMode(mode);
			render(Harness);

			for (const region of [rail(), sidebar()]) {
				await expect.element(region).toBeVisible();
				const style = getComputedStyle(region.element());
				expect(style.borderInlineEndStyle).toBe('solid');
				expect(style.backgroundColor).not.toBe('rgba(0, 0, 0, 0)');
			}
		});

		it('collapses and expands the sidebar', async () => {
			await setTheme(theme);
			await setMode(mode);
			render(Harness);

			await toggle().click();
			await expect.element(collapsedSidebar()).not.toBeVisible();

			await toggle().click();
			await expect.element(sidebar()).toBeVisible();
		});
	});

	it('follows the border width of the theme', async () => {
		await setTheme(theme);
		render(Harness);

		const width = getComputedStyle(sidebar().element()).borderInlineEndWidth;
		const thin = getComputedStyle(document.documentElement)
			.getPropertyValue('--border-width-thin')
			.trim();

		expect(parseFloat(width)).toBe(parseFloat(thin || '1'));
	});

	it('casts a shadow only where the theme has an offset', async () => {
		await setTheme(theme);
		render(Harness);

		const shadow = getComputedStyle(rail().element()).boxShadow;

		if (shadowOffset() > 0) expect(shadow).not.toBe('none');
		else expect(shadow).toBe('none');
	});
});
