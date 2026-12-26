import { page, userEvent } from 'vitest/browser';
import { describe, expect, it, vi } from 'vitest';
import { mount } from 'svelte';
import { render } from 'vitest-browser-svelte';

import '#lib/styles/index.css';
import { hasFocusShadow, hidesDefaultRing, pinFocusTokens, tabTo } from '#lib/testing/focus';
import Harness from '#lib/primitives/layout/LayoutHarness.test.svelte';
import ScrollHarness from '#lib/primitives/layout/LayoutScrollHarness.test.svelte';
import Nested from '#lib/primitives/layout/sidebar/SidebarNested.test.svelte';
import Field from '#lib/primitives/layout/sidebar/SidebarField.test.svelte';

const rail = () => page.getByRole('navigation', { name: 'Sections' });
const sidebar = () => page.getByRole('navigation', { name: 'Navigation', exact: true });
const toggle = () => page.getByRole('button', { name: 'Toggle navigation' });
const collapsedSidebar = () => page.getByTestId('sidebar');
const field = (name: string) => page.getByTestId(name);
const press = (name: string) =>
	(page.getByRole('button', { name }).element() as HTMLElement).click();

describe('collapse', () => {
	it('hides the sidebar and keeps the rail when toggled', async () => {
		render(Harness);

		await toggle().click();

		await expect.element(toggle()).toHaveAttribute('aria-expanded', 'false');
		await expect.element(collapsedSidebar()).not.toBeVisible();
		await expect.element(rail()).toBeVisible();
		expect((collapsedSidebar().element() as HTMLElement).inert).toBe(true);
	});

	it('shows the sidebar again when toggled back', async () => {
		render(Harness);

		await toggle().click();
		await toggle().click();

		await expect.element(sidebar()).toBeVisible();
		await expect.element(toggle()).toHaveAttribute('aria-expanded', 'true');
	});

	it('gives the main area the room of a collapsed sidebar', async () => {
		render(Harness);
		const main = page.getByRole('main');
		const before = main.element().getBoundingClientRect().width;

		await toggle().click();

		await expect.poll(() => main.element().getBoundingClientRect().width).toBeGreaterThan(before);
	});

	it('hides the whole sidebar when there is no rail', async () => {
		render(Harness, { rail: false });

		await toggle().click();

		await expect.element(collapsedSidebar()).not.toBeVisible();
	});

	it('binds open both ways', async () => {
		render(Harness);

		await toggle().click();
		await expect.element(field('open')).toHaveTextContent('false');

		await press('Set open');
		await expect.element(sidebar()).toBeVisible();
		await expect.element(toggle()).toHaveAttribute('aria-expanded', 'true');
	});

	it('starts collapsed when open is false', async () => {
		render(Harness, { open: false });

		await expect.element(collapsedSidebar()).not.toBeVisible();
		await expect.element(toggle()).toHaveAttribute('aria-expanded', 'false');
	});

	it('animates the width with the motion token', async () => {
		render(Harness);
		const element = sidebar().element();
		element.style.setProperty('--motion-slide', '0.01s linear');

		expect(getComputedStyle(element).transitionDuration).toContain('0.01s');
		expect(getComputedStyle(element).transitionProperty).toContain('inline-size');
	});
});

describe('sidebar parts', () => {
	it('shows a search field at the top and the user at the bottom', async () => {
		render(Harness);

		await expect.element(sidebar().getByRole('searchbox', { name: 'Search' })).toBeVisible();
		await expect.element(sidebar().getByRole('link', { name: 'Account' })).toBeVisible();
	});

	it('pins the footer to the bottom of the sidebar', async () => {
		render(Harness);

		const footer = sidebar().getByRole('link', { name: 'Account' }).element().parentElement!;

		expect(footer.getBoundingClientRect().bottom).toBe(
			sidebar().element().getBoundingClientRect().bottom
		);
	});

	it('folds a group from its title', async () => {
		render(Harness);
		const title = sidebar().getByRole('button', { name: 'Labels' });
		await expect.element(title).toHaveAttribute('aria-expanded', 'true');
		await expect.element(page.getByRole('link', { name: 'Work' })).toBeVisible();

		await title.click();

		await expect.element(title).toHaveAttribute('aria-expanded', 'false');
		await expect.element(page.getByRole('link', { name: 'Work' })).not.toBeInTheDocument();
		const controls = title.element().getAttribute('aria-controls');
		expect(document.getElementById(controls!)?.hidden).toBe(true);
	});

	it('styles group titles with the sidebar title tokens', async () => {
		document.body.style.setProperty('--layout-sidebar-title-fg', 'rgb(1, 2, 3)');
		document.body.style.setProperty('--layout-sidebar-title-font', '800 20px serif');
		document.body.style.setProperty('--layout-sidebar-title-tracking', '3px');
		try {
			render(Harness);

			const style = getComputedStyle(sidebar().getByRole('button', { name: 'Labels' }).element());
			expect(style.color).toBe('rgb(1, 2, 3)');
			expect(style.fontSize).toBe('20px');
			expect(style.fontWeight).toBe('800');
			expect(style.letterSpacing).toBe('3px');
		} finally {
			for (const name of [
				'--layout-sidebar-title-fg',
				'--layout-sidebar-title-font',
				'--layout-sidebar-title-tracking'
			])
				document.body.style.removeProperty(name);
		}
	});

	it('pins rail footer items below the others', async () => {
		render(Harness);

		const preferences = page.getByRole('link', { name: 'Preferences' }).element();
		const docs = page.getByRole('link', { name: 'Docs' }).element();
		const rail = page.getByTestId('rail').element();

		expect(preferences.getBoundingClientRect().top).toBeGreaterThan(
			docs.getBoundingClientRect().bottom
		);
		expect(
			rail.getBoundingClientRect().bottom - preferences.getBoundingClientRect().bottom
		).toBeLessThan(64);
	});

	it('draws an icon in the toggle and in each rail item', async () => {
		render(Harness);

		expect(toggle().element().querySelector('svg')).not.toBeNull();
		const entries = [...rail().element().querySelectorAll('button, a')];
		expect(entries.length).toBeGreaterThan(0);
		for (const entry of entries) expect(entry.querySelector('svg')).not.toBeNull();
	});
});

describe('sidebar focus', () => {
	it('shows the focus shadow on the sidebar when its scrolling content has keyboard focus', async () => {
		const unpin = pinFocusTokens();
		try {
			render(ScrollHarness, { part: 'sidebar' });
			const nav = sidebar().element();
			expect(hasFocusShadow(nav)).toBe(false);

			await vi.waitFor(async () => {
				await userEvent.tab();
				expect(nav.contains(document.activeElement)).toBe(true);
			});

			await vi.waitFor(() => expect(hasFocusShadow(nav)).toBe(true));
			expect(hidesDefaultRing(document.activeElement!)).toBe(true);
		} finally {
			unpin();
		}
	});

	it('draws an outline on a focused group title', async () => {
		render(Harness);
		const title = page.getByRole('button', { name: 'Labels' }).element();
		expect(getComputedStyle(title).outlineStyle).toBe('none');

		await tabTo(title);

		expect(getComputedStyle(title).outlineStyle).toBe('solid');
	});
});

describe('toggle icon', () => {
	const chevron = () => toggle().element().querySelector('[data-icon]')?.getAttribute('data-icon');

	it('is solid while the sidebar is open, then outlined', async () => {
		render(Harness);
		expect(chevron()).toBe('expanded');

		await toggle().click();

		expect(chevron()).toBe('collapsed');
	});
});

describe('toggle custom icon', () => {
	it('renders the given icon instead of the default one', async () => {
		render(Harness, { customIcon: true });

		await expect.element(page.getByTestId('custom-icon')).toBeVisible();
		expect(toggle().element().querySelector('[data-icon]')).toBeNull();
	});
});

describe('toggle onclick', () => {
	it('calls the consumer handler and still collapses', async () => {
		render(Harness);

		await toggle().click();

		await expect.element(field('toggle-clicks')).toHaveTextContent('1');
		await expect.element(toggle()).toHaveAttribute('aria-expanded', 'false');
	});

	it('lets the handler cancel the collapse with preventDefault', async () => {
		render(Harness, { vetoToggle: true });

		await toggle().click();

		await expect.element(field('toggle-clicks')).toHaveTextContent('1');
		await expect.element(toggle()).toHaveAttribute('aria-expanded', 'true');
		await expect.element(sidebar()).toBeVisible();
	});
});

describe('keyboard', () => {
	it('collapses the sidebar from the toggle with Enter and Space', async () => {
		render(Harness, { railToggle: true });
		(toggle().element() as HTMLElement).focus();

		await userEvent.keyboard('{Enter}');
		await expect.element(toggle()).toHaveAttribute('aria-expanded', 'false');

		await userEvent.keyboard(' ');
		await expect.element(toggle()).toHaveAttribute('aria-expanded', 'true');
	});

	it('folds a group with Enter and Space', async () => {
		render(Harness);
		const title = sidebar().getByRole('button', { name: 'Labels' });
		(title.element() as HTMLElement).focus();

		await userEvent.keyboard('{Enter}');
		await expect.element(title).toHaveAttribute('aria-expanded', 'false');

		await userEvent.keyboard(' ');
		await expect.element(title).toHaveAttribute('aria-expanded', 'true');
	});

	it('tabs through the rail first, skipping disabled items, then the sidebar', async () => {
		render(Harness, { railToggle: true });
		(document.body as HTMLElement).focus();

		const reached: string[] = [];
		for (let press = 0; press < 9; press++) {
			await userEvent.keyboard('{Tab}');
			const active = document.activeElement;
			reached.push(active?.getAttribute('aria-label') ?? active?.textContent?.trim() ?? '');
		}

		expect(reached.slice(0, 6)).toEqual([
			'Toggle navigation',
			'Inbox',
			'Projects',
			'Help',
			'Docs',
			'Preferences'
		]);
		expect(reached).not.toContain('Archive');
		expect(reached[6]).toBe('Search');
	});

	it('keeps the collapsed sidebar out of the tab order', async () => {
		render(Harness, { railToggle: true });
		await toggle().click();
		(toggle().element() as HTMLElement).focus();

		const sidebarElement = collapsedSidebar().element();
		for (let press = 0; press < 10; press++) {
			await userEvent.keyboard('{Tab}');
			expect(sidebarElement.contains(document.activeElement)).toBe(false);
		}
	});
});

describe('icon buttons', () => {
	it('sizes rail items and the toggle for their icon, not for text', async () => {
		render(Harness);
		const item = page.getByRole('button', { name: 'Inbox' }).element().getBoundingClientRect();
		const trigger = toggle().element().getBoundingClientRect();

		for (const box of [item, trigger]) {
			expect(box.width).toBeGreaterThanOrEqual(32);
			expect(box.width).toBe(box.height);
		}
	});

	it('draws the toggle icon at the size of the text', async () => {
		render(Harness);
		const icon = toggle().element().querySelector('svg')!.getBoundingClientRect();

		expect(icon.width).toBeGreaterThanOrEqual(16);
		expect(icon.width).toBe(icon.height);
	});
});

describe('a sidebar inside a sidebar', () => {
	it('refuses to render and names the way out', async () => {
		expect(() => mount(Nested, { target: document.body })).toThrow(
			'Sidebar.Root cannot be nested in another Sidebar.Root: wrap the inner one in its own Shell.Root'
		);
	});

	it('renders when the inner one has a shell of its own', async () => {
		render(Nested, { wrapped: true });

		await expect.element(page.getByRole('navigation', { name: 'Outer' })).toBeVisible();
		await expect.element(page.getByRole('navigation', { name: 'Inner' })).toBeVisible();
	});
});

describe('fields in a sidebar', () => {
	it('lets a Select fill a sidebar wider than --select-max-width', async () => {
		render(Field);
		const select = page.getByRole('combobox', { name: 'Status' });
		const row = page.getByTestId('row').element();

		await expect
			.poll(() => select.element().getBoundingClientRect().width)
			.toBeCloseTo(row.getBoundingClientRect().width, 0);
		expect(row.getBoundingClientRect().width).toBeGreaterThan(400);
	});
});
