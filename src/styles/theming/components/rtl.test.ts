import { afterEach, beforeEach, describe, expect, it, onTestFinished, vi } from 'vitest';
import { page } from 'vitest/browser';
import { render } from 'vitest-browser-svelte';

import '#lib/styles/index.css';
import '#lib/styles/theming/themes/neo-brutalism/index.css';
import MenuHarness from '#lib/primitives/menu/MenuHarness.test.svelte';
import { toaster } from '#lib/primitives/toast';
import SelectMultipleHarness from '#lib/primitives/form/select/SelectMultipleHarness.test.svelte';

import RtlHarness from '#lib/utils/RtlHarness.test.svelte';

beforeEach(async () => {
	await page.viewport(1000, 700);
	document.documentElement.dir = 'rtl';
});

afterEach(() => {
	toaster.clear();
	document.documentElement.removeAttribute('dir');
	vi.restoreAllMocks();
});

const find = (selector: string) => document.querySelector<HTMLElement>(selector)!;
const button = (name: string) => page.getByRole('button', { name, exact: true });

describe('right to left', () => {
	it('casts the shadows of a layout and of a menu item towards the inline end', async () => {
		document.documentElement.dataset.theme = 'neo-brutalism';
		onTestFinished(() => document.documentElement.removeAttribute('data-theme'));
		render(RtlHarness, { part: 'sidebar' });
		render(MenuHarness, {});
		await button('Actions').click();
		const item = page.getByRole('menuitem', { name: 'Edit' });
		await item.hover();

		await expect.poll(() => getComputedStyle(find('.sidebar')).boxShadow).toContain('-4px 4px');
		await expect.poll(() => getComputedStyle(item.element()).boxShadow).toContain('-4px 0px');
	});

	it('mirrors the rail shadow and the focus shadows of a layout', async () => {
		document.documentElement.dataset.theme = 'neo-brutalism';
		onTestFinished(() => document.documentElement.removeAttribute('data-theme'));
		render(RtlHarness, { part: 'sidebar' });
		await expect.element(button('Toggle navigation')).toBeInTheDocument();

		for (const [shadowed, focused] of [
			['.rail', '.rail'],
			['.sidebar', '.sidebar .inner']
		]) {
			await expect.poll(() => getComputedStyle(find(shadowed)).boxShadow).toContain('-4px 4px');
			find(focused).tabIndex = -1;
			find(focused).focus({ focusVisible: true } as FocusOptions);
			await expect.poll(() => getComputedStyle(find(shadowed)).boxShadow).toContain('-6px 6px');
		}
	});

	it('mirrors the bar of a menu item and of an option while pressed', async () => {
		document.documentElement.dataset.theme = 'neo-brutalism';
		onTestFinished(() => document.documentElement.removeAttribute('data-theme'));
		const shadowOf = (element: Element) => getComputedStyle(element).boxShadow;

		render(MenuHarness, {});
		await button('Actions').click();
		const item = page.getByRole('menuitem', { name: 'Duplicate' });
		const itemElement = item.element();
		const itemPress = item.click({ delay: 1500 }).then(() => {});
		await expect.poll(() => shadowOf(itemElement)).toContain('-8px 0px');
		await itemPress;

		render(SelectMultipleHarness);
		await page.getByRole('combobox').click();
		const option = page.getByRole('option').first();
		await option.hover();
		await expect.poll(() => shadowOf(option.element())).toContain('-4px 0px');
		const optionPress = option.click({ delay: 1500 }).then(() => {});
		await expect.poll(() => shadowOf(option.element())).toContain('-8px 0px');
		await optionPress;
	});
});
