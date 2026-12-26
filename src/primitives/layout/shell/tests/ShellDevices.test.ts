import { page, userEvent } from 'vitest/browser';
import { beforeEach, describe, expect, it, onTestFinished } from 'vitest';
import { render } from 'vitest-browser-svelte';

import '#lib/styles/index.css';
import Harness from '#lib/primitives/layout/tests/harness/Layout.test.svelte';
import Nested from '#lib/primitives/layout/tests/harness/LayoutNested.test.svelte';

const navbar = () => page.getByRole('navigation', { name: 'Quick links' });
const sidebar = () => page.getByRole('navigation', { name: 'Navigation', exact: true });
const field = (name: string) => page.getByTestId(name);
const root = () => page.getByTestId('root').element() as HTMLElement;
const frame = () => root().parentElement as HTMLElement;
const settle = () => new Promise((resolve) => setTimeout(resolve, 400));
const inertMain = () => page.getByRole('main').element().hasAttribute('inert');
const rotate = (width: string, height: string) => {
	frame().style.width = width;
	frame().style.height = height;
};

const tap = (element: Element) => {
	for (const type of ['pointerdown', 'pointerup']) {
		element.dispatchEvent(
			new PointerEvent(type, { pointerType: 'touch', isPrimary: true, bubbles: true })
		);
	}
	(element as HTMLElement).click();
};

describe('rotating a phone', () => {
	it('keeps the sheet usable through portrait, landscape and back', async () => {
		render(Harness, { width: '24rem', navbar: true, shellOpen: false });
		await page.getByRole('link', { name: 'Inbox' }).click();
		await expect.element(sidebar()).toBeVisible();
		await settle();

		rotate('52rem', '20rem');
		await settle();
		expect(root().hasAttribute('data-sheet')).toBe(false);
		expect(inertMain()).toBe(false);
		await expect.element(sidebar()).toBeVisible();

		rotate('24rem', '52rem');
		await settle();
		expect(root().hasAttribute('data-sheet')).toBe(true);
		expect(inertMain()).toBe(field('open').element().textContent === 'true');

		await page.getByRole('link', { name: 'About' }).click();
		await settle();
		expect(inertMain()).toBe(false);
		expect(document.querySelectorAll('[role="dialog"]:not([inert])')).toHaveLength(0);
	});

	it('keeps the floating sidebar and its scrim in step with each rotation', async () => {
		render(Harness, { width: '24rem' });
		await settle();
		const floats = () =>
			getComputedStyle(root().querySelector('.scrim') as HTMLElement).display !== 'none';
		expect(floats()).toBe(true);
		expect(inertMain()).toBe(true);

		rotate('52rem', '20rem');
		await settle();
		expect(floats()).toBe(false);
		expect(inertMain()).toBe(false);

		rotate('24rem', '52rem');
		await settle();
		expect(floats()).toBe(true);
		expect(inertMain()).toBe(true);
	});
});

describe('touch taps', () => {
	it('closes the floating sidebar when the scrim is tapped', async () => {
		render(Harness, { width: '24rem' });
		await expect.element(sidebar()).toBeVisible();
		await settle();

		tap(root().querySelector('.scrim') as Element);

		await expect.element(field('open')).toHaveTextContent('false');
		expect(inertMain()).toBe(false);
	});

	it('selects a rail item with a tap without a tooltip blocking the next tap', async () => {
		render(Harness, { width: '64rem' });
		await settle();
		const projects = page.getByRole('button', { name: 'Projects' });

		tap(projects.element());
		await expect.element(field('section')).toHaveTextContent('projects');
		tap(page.getByRole('button', { name: 'Inbox' }).element());
		await expect.element(field('section')).toHaveTextContent('inbox');
	});

	it('closes the sheet with a tap on the navbar item that opened it', async () => {
		render(Harness, { width: '24rem', navbar: true, shellOpen: false });
		tap(page.getByRole('link', { name: 'Inbox' }).element());
		await expect.element(sidebar()).toBeVisible();
		await settle();

		tap(page.getByRole('link', { name: 'Inbox' }).element());
		await expect.element(field('open')).toHaveTextContent('false');
		await expect.element(navbar()).toBeVisible();
	});
});

describe('shells that share a page', () => {
	const outer = () => page.getByRole('navigation', { name: 'Outer sidebar' });
	const inner = () => page.getByRole('navigation', { name: 'Inner sidebar' });

	beforeEach(async () => {
		const { innerWidth: width, innerHeight: height } = window;
		onTestFinished(() => page.viewport(width, height));
		await page.viewport(1200, 800);
	});

	it('keeps the toggle of an inner shell on its own sidebar', async () => {
		render(Nested, { mode: 'nested' });
		await expect.element(outer()).toBeVisible();
		await settle();

		await page.getByRole('button', { name: 'Toggle inner' }).click();

		await expect.element(field('inner-open')).toHaveTextContent('true');
		await expect.element(inner()).toBeVisible();
		await expect.element(field('outer-open')).toHaveTextContent('true');
		await expect.element(outer()).toBeVisible();
	});

	it('selects sections of the inner rail without touching the outer one', async () => {
		render(Nested, { mode: 'nested' });
		await page.getByRole('button', { name: 'Inner item' }).click();

		await expect.element(field('inner-open')).toHaveTextContent('true');
		await expect.element(field('outer-open')).toHaveTextContent('true');
		await expect
			.element(page.getByRole('button', { name: 'Outer item' }))
			.toHaveAttribute('aria-pressed', 'true');
	});

	it('does not throw with two sidebars in one shell, and the toggle follows the last', async () => {
		render(Nested, { mode: 'twin' });
		await settle();
		const toggle = page.getByRole('button', { name: 'Toggle navigation' });
		const sidebars = [...document.querySelectorAll<HTMLElement>('nav.sidebar')];
		const second = sidebars.find((nav) => nav.ariaLabel === 'Second sidebar') as HTMLElement;

		await expect.element(toggle).toHaveAttribute('aria-controls', second.id);
		await toggle.click();
		await expect.element(toggle).toHaveAttribute('aria-expanded', 'false');
		expect(second.dataset.state).toBe('closed');
	});

	it.each([
		{ name: 'a wide outer shell with its sidebar open', outerWidth: '64rem', outerStart: true },
		{ name: 'a narrow outer shell with its sidebar closed', outerWidth: '30rem', outerStart: false }
	])('closes only the floating inner sidebar on Escape beside $name', async (setup) => {
		render(Nested, { mode: 'nested', innerWidth: '28rem', innerStart: true, ...setup });
		await settle();
		const search = page.getByRole('navigation', { name: 'Inner sidebar' });
		await expect.element(search).toBeVisible();
		(page.getByRole('button', { name: 'Inner item' }).element() as HTMLElement).focus();

		await userEvent.keyboard('{Escape}');

		await expect.element(field('inner-open')).toHaveTextContent('false');
		await expect.element(field('outer-open')).toHaveTextContent(String(setup.outerStart));
	});

	it('keeps a wide inner shell wide inside a narrow outer shell', async () => {
		render(Nested, {
			mode: 'nested',
			outerWidth: '30rem',
			innerWidth: '64rem',
			outerStart: false,
			innerStart: true
		});
		await settle();

		expect(page.getByTestId('outer').element().hasAttribute('data-narrow')).toBe(true);
		expect(page.getByTestId('inner').element().hasAttribute('data-narrow')).toBe(false);
		const inner = page.getByRole('navigation', { name: 'Inner sidebar' }).element();
		expect(getComputedStyle(inner).position).not.toBe('absolute');
	});

	it('makes an inner shell inert with the main content of a floating outer sidebar', async () => {
		render(Nested, { mode: 'nested', outerWidth: '30rem', outerStart: true });
		await settle();

		const innerShell = page.getByTestId('inner').element();
		expect(innerShell.closest('[inert]')).not.toBeNull();
	});
});
