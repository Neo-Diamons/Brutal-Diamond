import { page, userEvent } from 'vitest/browser';
import { afterEach, describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';

import '#lib/styles/index.css';
import Harness from '#lib/primitives/layout/LayoutHarness.test.svelte';

const rail = () => page.getByRole('navigation', { name: 'Sections' });
const navbar = () => page.getByRole('navigation', { name: 'Quick links' });
const sidebar = () => page.getByRole('navigation', { name: 'Navigation', exact: true });
const field = (name: string) => page.getByTestId(name);
const root = () => page.getByTestId('root').element() as HTMLElement;
const frame = () => root().parentElement as HTMLElement;
const settle = () => new Promise((resolve) => setTimeout(resolve, 400));
const resize = (width: string) => {
	frame().style.width = width;
};
const display = (selector: string) =>
	getComputedStyle(document.querySelector(selector) as HTMLElement).display;

describe('a shell with a navbar', () => {
	it('swaps the rail for the navbar along the bottom, across the whole width', async () => {
		render(Harness, { width: '24rem', navbar: true });

		expect(rail().elements()).toHaveLength(0);
		await expect.element(navbar()).toBeVisible();

		const shell = root().getBoundingClientRect();
		const bar = navbar().element().getBoundingClientRect();
		const main = page.getByRole('main').element().getBoundingClientRect();

		expect(Math.round(bar.width)).toBe(Math.round(shell.width));
		expect(Math.round(bar.bottom)).toBe(Math.round(shell.bottom));
		expect(bar.top).toBeGreaterThanOrEqual(main.bottom - 1);
	});

	it('lays the navbar items out in one row', async () => {
		render(Harness, { width: '24rem', navbar: true });
		await expect.element(navbar()).toBeVisible();

		const tops = navbar()
			.getByRole('link')
			.elements()
			.map((item) => Math.round(item.getBoundingClientRect().top));

		expect(new Set(tops).size).toBe(1);
	});

	it('hides the navbar and keeps the rail and the open sidebar on a wide shell', async () => {
		render(Harness, { width: '64rem', navbar: true });

		expect(navbar().elements()).toHaveLength(0);
		await expect.element(rail()).toBeVisible();
		await expect.element(sidebar()).toBeVisible();
		expect(rail().element().getBoundingClientRect().width).toBeLessThan(
			root().getBoundingClientRect().width / 4
		);
	});

	it('shows the navbar even when the shell has no rail', async () => {
		render(Harness, { width: '24rem', navbar: true, rail: false });

		await expect.element(navbar()).toBeVisible();
	});

	it('shows the navbar even when the shell has no sidebar', async () => {
		render(Harness, { width: '24rem', navbar: true, sidebar: false });

		await expect.element(navbar()).toBeVisible();
		expect(rail().elements()).toHaveLength(0);
	});

	it('switches from 39.9rem to 40rem and follows a resize both ways', async () => {
		render(Harness, { width: '39.9rem', navbar: true });
		await expect.element(navbar()).toBeVisible();
		expect(display('[data-testid="rail"]')).toBe('none');

		resize('40rem');
		await expect.poll(() => display('[data-testid="navbar"]')).toBe('none');
		expect(display('[data-testid="rail"]')).not.toBe('none');

		resize('39.9rem');
		await expect.poll(() => display('[data-testid="navbar"]')).not.toBe('none');
		expect(display('[data-testid="rail"]')).toBe('none');
	});

	it('gives the rail back on a narrow shell when the navbar goes away', async () => {
		render(Harness, { width: '24rem', navbar: true });
		await expect.element(navbar()).toBeVisible();

		await page.getByRole('button', { name: 'Remove navbar' }).click();

		await expect.element(rail()).toBeVisible();
	});

	it('does not tie the toggle to the navbar', async () => {
		render(Harness, { width: '24rem', navbar: true, rail: false, sidebar: false });

		await expect
			.element(page.getByRole('button', { name: 'Toggle navigation' }))
			.not.toHaveAttribute('aria-controls');
	});
});

describe('the floating sidebar of a shell with a navbar', () => {
	const toggle = () => page.getByRole('button', { name: 'Toggle navigation' });
	const link = (name: string) => navbar().getByRole('link', { name });

	it('floats from the start of the shell, since the rail is gone', async () => {
		render(Harness, { width: '24rem', navbar: true });
		await expect.element(sidebar()).toBeVisible();

		const shell = root().getBoundingClientRect();
		const panel = sidebar().element().getBoundingClientRect();
		const main = page.getByRole('main').element().getBoundingClientRect();

		expect(Math.round(panel.left)).toBe(Math.round(shell.left));
		expect(Math.round(panel.top)).toBe(Math.round(main.top));
		expect(Math.round(main.width)).toBeGreaterThan(Math.round(panel.width));
	});

	it('keeps the sidebar inside a shell narrower than its width', async () => {
		render(Harness, { width: '18rem', navbar: true });

		const shell = root().getBoundingClientRect();
		const panel = sidebar().element().getBoundingClientRect();

		expect(panel.left).toBeGreaterThanOrEqual(shell.left);
		expect(panel.right).toBeLessThanOrEqual(shell.right + 1);
	});

	it('leaves the navbar above the scrim and usable', async () => {
		render(Harness, { width: '24rem', navbar: true });
		await expect.element(sidebar()).toBeVisible();

		await link('Projects').click();

		await expect.element(field('section')).toHaveTextContent('projects');
		await expect.element(field('open')).toHaveTextContent('true');
	});

	it('does not make the navbar inert while the main content is', async () => {
		render(Harness, { width: '24rem', navbar: true });

		await expect.poll(() => (page.getByRole('main').element() as HTMLElement).inert).toBe(true);
		expect((navbar().element() as HTMLElement).inert).toBe(false);
		expect(navbar().element().closest('[inert]')).toBeNull();
	});

	it('opens from a navbar item and moves the focus into the sidebar', async () => {
		render(Harness, { width: '24rem', navbar: true, open: false });

		await link('Projects').click();

		await expect.element(field('open')).toHaveTextContent('true');
		await expect.element(page.getByRole('searchbox', { name: 'Search' })).toHaveFocus();
	});

	it('gives the focus back to the toggle in the main area when Escape closes it', async () => {
		render(Harness, { width: '24rem', navbar: true });
		(page.getByRole('searchbox', { name: 'Search' }).element() as HTMLElement).focus();

		await userEvent.keyboard('{Escape}');

		await expect.element(field('open')).toHaveTextContent('false');
		await expect.element(toggle()).toHaveFocus();
	});

	it('gives the focus back to the navbar when nothing else opens the sidebar', async () => {
		render(Harness, { width: '24rem', navbar: true, header: false });
		(page.getByRole('searchbox', { name: 'Search' }).element() as HTMLElement).focus();

		await userEvent.keyboard('{Escape}');

		await expect.element(field('open')).toHaveTextContent('false');
		await expect.element(link('Inbox')).toHaveFocus();
	});

	it('gives the focus back the same way when the scrim closes it', async () => {
		render(Harness, { width: '24rem', navbar: true, header: false });
		(page.getByRole('searchbox', { name: 'Search' }).element() as HTMLElement).focus();

		document.querySelector<HTMLElement>('.scrim')!.click();

		await expect.element(field('open')).toHaveTextContent('false');
		await expect.element(link('Inbox')).toHaveFocus();
	});

	it('does not touch the sidebar on a wide shell when a navbar item exists', async () => {
		render(Harness, { width: '64rem', navbar: true });
		await settle();

		await expect.element(field('open')).toHaveTextContent('true');
		expect((page.getByRole('main').element() as HTMLElement).inert).toBe(false);
	});
});

describe('navbar edge cases in a shell', () => {
	const link = (name: string) => navbar().getByRole('link', { name });

	it('ignores a disabled navbar item', async () => {
		render(Harness, { width: '24rem', navbar: true, open: false });

		(link('Archive').element() as HTMLElement).dispatchEvent(
			new MouseEvent('click', { bubbles: true, cancelable: true })
		);
		await settle();

		await expect.element(field('open')).toHaveTextContent('false');
		await expect.element(field('section')).toHaveTextContent('inbox');
	});

	it('runs the handler of an item that does nothing to the sidebar', async () => {
		render(Harness, { width: '24rem', navbar: true, open: false });

		await link('About').click();

		await expect.element(field('click')).toHaveTextContent('about');
		await expect.element(field('open')).toHaveTextContent('false');
	});

	it('closes with Escape pressed on a navbar item, keeping the focus there', async () => {
		render(Harness, { width: '24rem', navbar: true });
		(link('Projects').element() as HTMLElement).focus();

		await userEvent.keyboard('{Escape}');

		await expect.element(field('open')).toHaveTextContent('false');
		await expect.element(link('Projects')).toHaveFocus();
	});

	it('keeps the focus on a navbar item when the shell narrows with the sidebar open', async () => {
		render(Harness, { width: '64rem', navbar: true });
		await expect.element(sidebar()).toBeVisible();

		resize('24rem');
		await expect.poll(() => display('[data-testid="navbar"]')).not.toBe('none');
		(link('Projects').element() as HTMLElement).focus();
		await settle();

		await expect.element(link('Projects')).toHaveFocus();
	});

	it('toggles the sidebar again and again from the same navbar item', async () => {
		render(Harness, { width: '24rem', navbar: true, open: false });
		const states: string[] = [];

		for (let i = 0; i < 4; i++) {
			await link('Projects').click();
			await settle();
			states.push(field('open').element().textContent ?? '');
		}

		expect(states).toEqual(['true', 'false', 'true', 'false']);
	});

	it('keeps a fixed navbar out of the grid but still hides it on a wide shell', async () => {
		render(Harness, { width: '24rem', navbar: true, navbarFixed: true });
		await expect.element(navbar()).toBeVisible();
		expect(getComputedStyle(navbar().element()).position).toBe('fixed');

		resize('64rem');

		await expect.poll(() => display('[data-testid="navbar"]')).toBe('none');
	});

	it('keeps the navbar across the whole width, and the sidebar from its start edge, in right to left', async () => {
		document.documentElement.dir = 'rtl';
		render(Harness, { width: '24rem', navbar: true });
		await expect.element(sidebar()).toBeVisible();

		const shell = root().getBoundingClientRect();
		const bar = navbar().element().getBoundingClientRect();
		const panel = sidebar().element().getBoundingClientRect();

		expect(Math.round(bar.width)).toBe(Math.round(shell.width));
		expect(Math.round(panel.right)).toBe(Math.round(shell.right));
	});

	afterEach(() => {
		document.documentElement.removeAttribute('dir');
	});
});
