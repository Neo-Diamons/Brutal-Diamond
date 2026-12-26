import { page } from 'vitest/browser';
import { describe, expect } from 'vitest';
import { render } from 'vitest-browser-svelte';

import '#lib/styles/index.css';
import { readToken, traitTests } from '#lib/testing/themes';
import Harness from '#lib/primitives/layout/tests/harness/Layout.test.svelte';

const navbar = () => page.getByRole('navigation', { name: 'Quick links' });
const box = (el: Element) => el.getBoundingClientRect();
const openSheet = async () => {
	await page.getByRole('link', { name: 'Inbox' }).click();
	await expect.element(page.getByTestId('open')).toHaveTextContent('true');
	await expect
		.element(page.getByRole('navigation', { name: 'Navigation', exact: true }))
		.toBeVisible();
};

describe('a theme that floats the shell navbar', () => {
	const itTrait = traitTests(() => readToken('--navbar-position') === 'absolute');

	itTrait('lets the page run behind the navbar', async () => {
		render(Harness, { width: '24rem', navbar: true });
		await expect.element(navbar()).toBeVisible();

		const bar = box(navbar().element());
		const mainElement = page.getByRole('main').element();
		const main = box(mainElement);

		expect(main.top).toBe(box(mainElement.parentElement!).top);
		expect(bar.top).toBeGreaterThan(main.top);
		expect(bar.bottom).toBeLessThan(main.bottom);
		expect(bar.left).toBeGreaterThan(main.left);
		expect(bar.right).toBeLessThan(main.right);
	});

	itTrait('floats the sidebar sheet above a navbar that stays reachable', async () => {
		render(Harness, { width: '24rem', navbar: true });
		await openSheet();
		const dialog = page.getByRole('dialog');

		const bar = navbar().element();
		const { left, top, width, height } = box(bar);

		await expect.poll(() => box(dialog.element()).bottom).toBeLessThanOrEqual(box(bar).top);
		await expect
			.poll(() => bar.contains(document.elementFromPoint(left + width / 2, top + height / 2)))
			.toBe(true);
	});
});
