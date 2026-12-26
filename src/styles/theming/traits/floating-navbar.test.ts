import { page } from 'vitest/browser';
import { describe, expect } from 'vitest';
import { render } from 'vitest-browser-svelte';

import '#lib/styles/index.css';
import { readToken, traitTests } from '#lib/testing/themes';
import Harness from '#lib/primitives/layout/LayoutHarness.test.svelte';

const navbar = () => page.getByRole('navigation', { name: 'Quick links' });
const box = (el: Element) => el.getBoundingClientRect();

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
});
