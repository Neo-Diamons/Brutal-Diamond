import { page } from 'vitest/browser';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';

import '#lib/styles/index.css';
import { hasFocusShadow, hidesDefaultRing, pinFocusTokens, tabTo } from '#lib/testing/focus';
import Harness from '#lib/primitives/layout/LayoutHarness.test.svelte';
import ScrollHarness from '#lib/primitives/layout/LayoutScrollHarness.test.svelte';

const rail = () => page.getByRole('navigation', { name: 'Sections' });
const toggle = () => page.getByRole('button', { name: 'Toggle navigation' });
const collapsedSidebar = () => page.getByTestId('sidebar');
const field = (name: string) => page.getByTestId(name);
const press = (name: string) =>
	(page.getByRole('button', { name }).element() as HTMLElement).click();

describe('Rail and sections', () => {
	it('marks the active item with aria-current', async () => {
		render(Harness);

		await expect
			.element(page.getByRole('button', { name: 'Inbox' }))
			.toHaveAttribute('aria-current', 'true');
		await expect
			.element(page.getByRole('button', { name: 'Projects' }))
			.not.toHaveAttribute('aria-current');
	});

	it('colours rail icons from the --layout-rail-* tokens', async () => {
		const tokens = {
			'--layout-rail-fg': 'rgb(1, 2, 3)',
			'--layout-rail-hover-bg': 'rgb(4, 5, 6)',
			'--layout-rail-hover-fg': 'rgb(7, 8, 9)',
			'--layout-rail-current-bg': 'rgb(10, 11, 12)',
			'--layout-rail-current-fg': 'rgb(13, 14, 15)'
		};
		for (const [name, value] of Object.entries(tokens))
			document.body.style.setProperty(name, value);
		try {
			render(Harness);
			const idle = page.getByRole('button', { name: 'Projects' });
			const current = page.getByRole('button', { name: 'Inbox' });

			expect(getComputedStyle(idle.element()).color).toBe('rgb(1, 2, 3)');
			expect(getComputedStyle(current.element()).backgroundColor).toBe('rgb(10, 11, 12)');
			expect(getComputedStyle(current.element()).color).toBe('rgb(13, 14, 15)');

			await idle.hover();
			await vi.waitFor(() => {
				expect(getComputedStyle(idle.element()).backgroundColor).toBe('rgb(4, 5, 6)');
				expect(getComputedStyle(idle.element()).color).toBe('rgb(7, 8, 9)');
			});
		} finally {
			for (const name of Object.keys(tokens)) document.body.style.removeProperty(name);
		}
	});

	it('shows only the section of the active item', async () => {
		render(Harness);

		await expect.element(page.getByRole('link', { name: 'All mail' })).toBeVisible();
		await expect.element(page.getByRole('button', { name: 'New project' })).not.toBeInTheDocument();

		await page.getByRole('button', { name: 'Projects' }).click();

		await expect.element(page.getByRole('button', { name: 'New project' })).toBeVisible();
		await expect.element(page.getByRole('link', { name: 'All mail' })).not.toBeInTheDocument();
		await expect
			.element(page.getByRole('button', { name: 'Projects' }))
			.toHaveAttribute('aria-current', 'true');
	});

	it('binds the value of the rail', async () => {
		render(Harness);

		await page.getByRole('button', { name: 'Projects' }).click();

		await expect.element(field('section')).toHaveTextContent('projects');
	});

	it('follows the value set from outside', async () => {
		render(Harness, { section: 'projects' });

		await expect.element(page.getByRole('button', { name: 'New project' })).toBeVisible();
	});

	it('shows nothing in the sidebar when no section matches', async () => {
		render(Harness, { section: 'none' });

		await expect.element(page.getByRole('link', { name: 'All mail' })).not.toBeInTheDocument();
		await expect.element(page.getByRole('button', { name: 'New project' })).not.toBeInTheDocument();
	});

	it('ignores a disabled item', async () => {
		render(Harness);

		await page.getByRole('button', { name: 'Archive' }).click({ force: true });

		await expect.element(field('section')).toHaveTextContent('inbox');
	});

	it('renders an item with an href as a link', async () => {
		render(Harness);

		const help = page.getByRole('link', { name: 'Help' });
		await expect.element(help).toHaveAttribute('href', '#help');
		await expect.element(help).not.toHaveAttribute('aria-current');

		await help.click();

		await expect.element(field('click')).toHaveTextContent('help');
		await expect.element(field('section')).toHaveTextContent('inbox');
	});

	it('marks a link flagged active with aria-current="page"', async () => {
		render(Harness);

		await expect
			.element(page.getByRole('link', { name: 'Docs' }))
			.toHaveAttribute('aria-current', 'page');
	});

	it('shows the label of an item as a tooltip', async () => {
		render(Harness);

		await page.getByRole('button', { name: 'Projects' }).hover();

		await expect.element(page.getByRole('tooltip')).toHaveTextContent('Projects');
	});

	it('works without a sidebar', async () => {
		render(Harness, { sidebar: false });

		await page.getByRole('button', { name: 'Projects' }).click();

		await expect.element(field('section')).toHaveTextContent('projects');
		await expect.element(page.getByRole('main')).toBeVisible();
	});

	it('works without a rail: the sidebar shows its content', async () => {
		render(Harness, { rail: false, sections: false });

		await expect.element(page.getByText('Sidebar content')).toBeVisible();
	});

	it('shows every section when there is no rail', async () => {
		render(Harness, { rail: false });

		await expect.element(page.getByRole('link', { name: 'All mail' })).toBeVisible();
		await expect.element(page.getByRole('button', { name: 'New project' })).toBeVisible();
	});

	it('goes back to showing every section when the rail unmounts', async () => {
		render(Harness);
		await expect.element(page.getByRole('button', { name: 'New project' })).not.toBeInTheDocument();

		await press('Remove rail');

		await expect.element(page.getByRole('button', { name: 'New project' })).toBeVisible();
	});

	it('works without a toggle', async () => {
		render(Harness, { header: false });

		await expect.element(toggle()).not.toBeInTheDocument();
		await expect.element(page.getByText('Page content')).toBeVisible();
	});
});

describe('rail focus', () => {
	it('shows the focus shadow when the scrolling rail itself has keyboard focus', async () => {
		const unpin = pinFocusTokens();
		try {
			render(ScrollHarness, { part: 'rail' });
			const nav = rail().element();
			expect(hasFocusShadow(nav)).toBe(false);

			await tabTo(nav);

			await vi.waitFor(() => expect(hasFocusShadow(nav)).toBe(true));
			expect(hidesDefaultRing(nav)).toBe(true);
		} finally {
			unpin();
		}
	});
});

describe('toggle in the rail', () => {
	it('sits at the top of the rail and collapses the sidebar', async () => {
		render(Harness, { railToggle: true });

		await expect.element(rail().getByRole('button', { name: 'Toggle navigation' })).toBeVisible();
		expect(toggle().elements()).toHaveLength(1);

		await toggle().click();

		await expect.element(collapsedSidebar()).not.toBeVisible();
		await expect.element(rail()).toBeVisible();
	});
});
