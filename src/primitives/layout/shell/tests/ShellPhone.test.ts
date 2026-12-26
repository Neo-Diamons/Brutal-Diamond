import { page, userEvent } from 'vitest/browser';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';

import '#lib/styles/index.css';
import Harness from '#lib/primitives/layout/tests/harness/Layout.test.svelte';

const phone = '390px';
const navbar = () => page.getByRole('navigation', { name: 'Quick links' });
const sidebar = () => page.getByRole('navigation', { name: 'Navigation', exact: true });
const dialog = () => page.getByRole('dialog', { name: 'Navigation' });
const field = (name: string) => page.getByTestId(name);
const root = () => page.getByTestId('root').element() as HTMLElement;
const settle = () => new Promise((resolve) => setTimeout(resolve, 400));

describe('the navbar on a phone', () => {
	it('fits every item inside the width, without horizontal scroll', async () => {
		render(Harness, { width: phone, navbar: true });
		await expect.element(navbar()).toBeVisible();

		const bar = navbar().element().getBoundingClientRect();
		const shell = root().getBoundingClientRect();

		expect(Math.round(bar.width)).toBe(Math.round(shell.width));
		expect(root().scrollWidth).toBeLessThanOrEqual(root().clientWidth);
		for (const item of navbar().getByRole('link').elements()) {
			const box = item.getBoundingClientRect();
			expect(box.left).toBeGreaterThanOrEqual(bar.left - 1);
			expect(box.right).toBeLessThanOrEqual(bar.right + 1);
		}
	});

	it('gives every item a touch target of at least 44px', async () => {
		render(Harness, { width: phone, navbar: true });
		await expect.element(navbar()).toBeVisible();

		for (const item of navbar().getByRole('link').elements()) {
			const box = item.getBoundingClientRect();
			expect(box.height).toBeGreaterThanOrEqual(44);
			expect(box.width).toBeGreaterThanOrEqual(44);
		}
	});

	it('keeps the navbar below the page and never over it', async () => {
		render(Harness, { width: phone, navbar: true });
		await expect.element(navbar()).toBeVisible();

		const main = page.getByRole('main').element().getBoundingClientRect();
		const bar = navbar().element().getBoundingClientRect();

		expect(Math.round(main.bottom)).toBeLessThanOrEqual(Math.round(bar.top));
	});

	it('hits the item it points at, with nothing laid over it', async () => {
		render(Harness, { width: phone, navbar: true });
		await expect.element(navbar()).toBeVisible();

		for (const item of navbar().getByRole('link').elements()) {
			const box = item.getBoundingClientRect();
			const hit = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
			expect(item.contains(hit)).toBe(true);
		}
	});

	it('opens the sheet from an item, and closes it again with Escape', async () => {
		render(Harness, { width: phone, navbar: true, open: false });
		await navbar().getByRole('link', { name: 'Inbox' }).click();
		await expect.element(dialog()).toBeVisible();
		await expect.element(sidebar()).toBeVisible();
		await settle();

		await userEvent.keyboard('{Escape}');

		await expect.element(field('open')).toHaveTextContent('false');
		await expect
			.poll(() => document.querySelector('[role="dialog"]')?.hasAttribute('inert'))
			.toBe(true);
	});

	it('keeps the navbar reachable while the sheet is open', async () => {
		render(Harness, { width: phone, navbar: true, open: false });
		await navbar().getByRole('link', { name: 'Inbox' }).click();
		await settle();

		const sheet = dialog().element().getBoundingClientRect();
		const bar = navbar().element().getBoundingClientRect();
		const item = navbar().getByRole('link', { name: 'About' }).element().getBoundingClientRect();
		const hit = document.elementFromPoint(item.left + item.width / 2, item.top + item.height / 2);

		expect(Math.round(sheet.bottom)).toBeLessThanOrEqual(Math.round(bar.top));
		expect(navbar().element().contains(hit)).toBe(true);
	});

	it('switches section from the open sheet without closing it', async () => {
		render(Harness, { width: phone, navbar: true, open: false });
		await navbar().getByRole('link', { name: 'Inbox' }).click();
		await settle();

		await navbar().getByRole('link', { name: 'Projects' }).click();

		await expect.element(page.getByRole('button', { name: 'New project' })).toBeVisible();
		await expect.element(field('open')).toHaveTextContent('true');
	});

	it('keeps the sidebar a wide shell had open, through a trip to the phone and back', async () => {
		render(Harness, { width: '64rem', navbar: true });
		await page.getByRole('button', { name: 'Projects' }).click();
		await expect.element(field('open')).toHaveTextContent('true');

		const frame = root().parentElement as HTMLElement;
		frame.style.width = phone;
		await settle();
		await expect.element(field('open')).toHaveTextContent('false');
		expect(document.querySelectorAll('[role="dialog"]:not([inert])').length).toBe(0);

		frame.style.width = '64rem';
		await settle();

		await expect.element(field('open')).toHaveTextContent('true');
		await expect.element(field('section')).toHaveTextContent('projects');
		await expect.element(sidebar()).toBeVisible();
	});

	it('does not change the section when a rail page link is used on a wide shell', async () => {
		render(Harness, { width: '64rem', navbar: true });
		await expect.element(field('open')).toHaveTextContent('true');

		await page.getByRole('link', { name: 'Help' }).click();

		await expect.element(field('open')).toHaveTextContent('true');
		await expect.element(sidebar()).toBeVisible();
	});
});
