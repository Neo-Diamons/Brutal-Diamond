import { page } from 'vitest/browser';
import { afterEach, describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';

import '#lib/styles/index.css';
import Harness from '#lib/primitives/layout/tests/harness/Layout.test.svelte';

const navbar = () => page.getByRole('navigation', { name: 'Quick links' });
const sidebar = () => page.getByRole('navigation', { name: 'Navigation', exact: true });
const field = (name: string) => page.getByTestId(name);
const root = () => page.getByTestId('root').element() as HTMLElement;
const frame = () => root().parentElement as HTMLElement;
const settle = () => new Promise((resolve) => setTimeout(resolve, 400));
const resize = (width: string) => {
	frame().style.width = width;
};
const scrimDisplay = () => getComputedStyle(root().querySelector('.scrim') as HTMLElement).display;
const inertMain = () => page.getByRole('main').element().hasAttribute('inert');

afterEach(() => {
	document.documentElement.style.fontSize = '';
});

describe('the narrow breakpoint, measured the way CSS measures it', () => {
	it.each(['639.4px', '639.5px', '639.6px', '639.9px'])(
		'agrees with the container query on a shell %s wide',
		async (width) => {
			render(Harness, { width, navbar: true, shellOpen: false });
			await settle();

			await expect.element(navbar()).toBeVisible();
			expect(root().hasAttribute('data-sheet')).toBe(true);
		}
	);

	it.each(['639.4px', '639.6px', '639.9px'])(
		'floats and inerts the content together on a shell %s wide',
		async (width) => {
			render(Harness, { width });
			await settle();

			const floats = scrimDisplay() !== 'none';
			expect(floats).toBe(true);
			expect(inertMain()).toBe(floats);
		}
	);

	it('moves with --layout-breakpoint, set on the shell or on an ancestor', async () => {
		render(Harness, { width: '700px', navbar: true });
		await expect.poll(() => root().hasAttribute('data-narrow')).toBe(false);

		frame().style.setProperty('--layout-breakpoint', '60rem');
		await expect.poll(() => root().hasAttribute('data-narrow')).toBe(true);
		expect(root().hasAttribute('data-sheet')).toBe(true);

		frame().style.setProperty('--layout-breakpoint', '30rem');
		await expect.poll(() => root().hasAttribute('data-narrow')).toBe(false);
	});

	it('measures a shell that was told to start narrow, and lets go of the hint', async () => {
		render(Harness, { width: '700px', navbar: true, narrow: true });

		await expect.poll(() => root().hasAttribute('data-narrow')).toBe(false);
		expect(root().hasAttribute('data-sheet')).toBe(false);
	});

	it('keeps a narrow shell narrow once measured', async () => {
		render(Harness, { width: '24rem', navbar: true });

		await expect.poll(() => root().hasAttribute('data-narrow')).toBe(true);
		expect(root().hasAttribute('data-sheet')).toBe(true);
	});

	it('measures with a probe that takes no room and cannot be reached', async () => {
		render(Harness, { width: '700px' });
		await settle();

		const probe = root().querySelector(
			'[aria-hidden="true"][style*="--layout-breakpoint"]'
		) as HTMLElement;
		const box = probe.getBoundingClientRect();

		expect(probe.getAttribute('aria-hidden')).toBe('true');
		expect(getComputedStyle(probe).visibility).toBe('hidden');
		expect(box.height).toBe(0);
		expect(page.getByRole('main').element().getBoundingClientRect().right).toBeLessThanOrEqual(
			root().getBoundingClientRect().right
		);
		expect(probe.matches(':focus-visible, a, button, input, [tabindex]')).toBe(false);
	});

	it('follows a change of the root font size', async () => {
		render(Harness, { width: '700px', navbar: true });
		await expect.poll(() => root().hasAttribute('data-sheet')).toBe(false);

		document.documentElement.style.fontSize = '20px';
		await expect.poll(() => root().hasAttribute('data-sheet')).toBe(true);
	});
});

describe('a navbar that comes and goes', () => {
	it('closes the sheet when the navbar goes away, and gives the floating sidebar back', async () => {
		render(Harness, { width: '24rem', navbar: true, shellOpen: false });
		await page.getByRole('link', { name: 'Inbox' }).click();
		await expect.element(sidebar()).toBeVisible();
		await settle();

		await page.getByRole('button', { name: 'Remove navbar' }).click();

		expect(root().hasAttribute('data-sheet')).toBe(false);
		expect(document.querySelectorAll('[role="dialog"]')).toHaveLength(0);
		expect(inertMain()).toBe(field('open').element().textContent === 'true');
	});

	it('removes the sidebar while its sheet is open without leaving the page inert', async () => {
		render(Harness, { width: '24rem', navbar: true, shellOpen: false });
		await page.getByRole('link', { name: 'Inbox' }).click();
		await expect.element(sidebar()).toBeVisible();
		await settle();

		await page.getByRole('button', { name: 'Remove sidebar' }).click({ force: true });
		await settle();

		expect(sidebar().elements()).toHaveLength(0);
		expect(inertMain()).toBe(false);
		expect(document.body.style.overflow).not.toBe('hidden');
	});
});

describe('focus across the breakpoint', () => {
	it('keeps the focus on a field of the sidebar when the shell widens', async () => {
		render(Harness, { width: '24rem' });
		await expect.element(sidebar()).toBeVisible();
		await settle();
		const search = page.getByRole('searchbox', { name: 'Search' });
		(search.element() as HTMLElement).focus();
		expect(document.activeElement).toBe(search.element());

		resize('64rem');
		await settle();

		expect(document.activeElement).toBe(search.element());
	});

	it('keeps the focus on a field of the sidebar when a navbar shell widens from the sheet', async () => {
		render(Harness, { width: '24rem', navbar: true, shellOpen: false });
		await page.getByRole('link', { name: 'Inbox' }).click();
		await expect.element(sidebar()).toBeVisible();
		await settle();
		const search = page.getByRole('searchbox', { name: 'Search' });
		(search.element() as HTMLElement).focus();
		expect(document.activeElement).toBe(search.element());

		resize('64rem');
		await settle();

		expect(document.activeElement).toBe(search.element());
	});
});
