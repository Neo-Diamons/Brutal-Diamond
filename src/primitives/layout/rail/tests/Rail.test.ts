import { page, userEvent } from 'vitest/browser';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';

import '#lib/styles/index.css';
import { hasFocusShadow, hidesDefaultRing, pinFocusTokens, tabTo } from '#lib/testing/focus';
import Harness from '#lib/primitives/layout/tests/harness/Layout.test.svelte';
import ScrollHarness from '#lib/primitives/layout/tests/harness/LayoutScroll.test.svelte';
import Combined from './harness/RailCombined.test.svelte';
import RailActive from './harness/RailActive.test.svelte';

const rail = () => page.getByRole('navigation', { name: 'Sections' });
const toggle = () => page.getByRole('button', { name: 'Toggle navigation' });
const collapsedSidebar = () => page.getByTestId('sidebar');
const field = (name: string) => page.getByTestId(name);
const press = (name: string) =>
	(page.getByRole('button', { name }).element() as HTMLElement).click();

describe('Rail and sections', () => {
	it('reports the section on display with aria-pressed and aria-controls', async () => {
		render(Harness);

		const sidebarId = page.getByRole('navigation', { name: 'Navigation' }).element().id;
		const inbox = page.getByRole('button', { name: 'Inbox' });
		await expect.element(inbox).toHaveAttribute('aria-pressed', 'true');
		await expect.element(inbox).toHaveAttribute('aria-controls', sidebarId);
		await expect
			.element(page.getByRole('button', { name: 'Projects' }))
			.toHaveAttribute('aria-pressed', 'false');
		await expect.element(inbox).not.toHaveAttribute('aria-current');
	});

	it('reports no pressed section while the sidebar is closed', async () => {
		render(Harness, { open: false });

		await expect
			.element(page.getByRole('button', { name: 'Inbox' }))
			.toHaveAttribute('aria-pressed', 'false');
	});

	it('opens the closed sidebar on the section of the clicked item', async () => {
		render(Harness, { open: false });

		await page.getByRole('button', { name: 'Projects' }).click();

		await expect.element(field('open')).toHaveTextContent('true');
		await expect.element(field('section')).toHaveTextContent('projects');
		await expect
			.element(page.getByRole('button', { name: 'Projects' }))
			.toHaveAttribute('aria-pressed', 'true');
	});

	it('closes the sidebar when the item of the section on display is clicked', async () => {
		render(Harness);

		await page.getByRole('button', { name: 'Inbox' }).click();

		await expect.element(field('open')).toHaveTextContent('false');
		await expect
			.element(page.getByRole('button', { name: 'Inbox' }))
			.toHaveAttribute('aria-pressed', 'false');
	});

	it('keeps the sidebar open when another section is picked', async () => {
		render(Harness);

		await page.getByRole('button', { name: 'Projects' }).click();

		await expect.element(field('open')).toHaveTextContent('true');
		await expect.element(field('section')).toHaveTextContent('projects');
	});

	it('leaves the sidebar alone when a link is clicked', async () => {
		render(Harness, { open: false });

		await page.getByRole('link', { name: 'Help' }).click();

		await expect.element(field('open')).toHaveTextContent('false');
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
			.toHaveAttribute('aria-pressed', 'true');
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

describe('a rail item with a page and a section', () => {
	const dashboard = () => page.getByRole('link', { name: 'Dashboard' });

	it('is a link marked as the current page and reports its section as expanded', async () => {
		render(Combined);

		await expect.element(dashboard()).toHaveAttribute('aria-current', 'page');
		await expect.element(dashboard()).toHaveAttribute('aria-expanded', 'true');
		await expect
			.element(dashboard())
			.toHaveAttribute(
				'aria-controls',
				page.getByRole('navigation', { name: 'Navigation' }).element().id
			);
	});

	it('shows its section and goes to its page when clicked from another page', async () => {
		render(Combined);

		await page.getByRole('link', { name: 'Settings' }).click();
		await page.getByRole('button', { name: 'Projects' }).click();
		await expect.element(page.getByText('Project links')).toBeVisible();
		await expect.element(field('page')).toHaveTextContent('settings');

		await dashboard().click();

		await expect.element(field('page')).toHaveTextContent('dashboard');
		await expect.element(page.getByText('Overview links')).toBeVisible();
		await expect.element(dashboard()).toHaveAttribute('aria-current', 'page');
	});

	it('toggles the sidebar when clicked while its page is open', async () => {
		render(Combined);

		await dashboard().click();
		await expect.element(field('open')).toHaveTextContent('false');
		await expect.element(dashboard()).toHaveAttribute('aria-expanded', 'false');
		await expect.element(dashboard()).toHaveAttribute('aria-current', 'page');

		await dashboard().click();
		await expect.element(field('open')).toHaveTextContent('true');
		await expect.element(dashboard()).toHaveAttribute('aria-expanded', 'true');
	});

	it('goes to its page and selects its section without opening a closed sidebar', async () => {
		render(Combined, { open: false });

		await page.getByRole('link', { name: 'Settings' }).click();
		await dashboard().click();

		await expect.element(field('page')).toHaveTextContent('dashboard');
		await expect.element(field('open')).toHaveTextContent('false');
		await expect.element(dashboard()).toHaveAttribute('aria-expanded', 'false');
	});

	it('keeps the page when only the section changes', async () => {
		render(Combined);

		await page.getByRole('button', { name: 'Projects' }).click();

		await expect.element(field('page')).toHaveTextContent('dashboard');
		await expect.element(dashboard()).toHaveAttribute('aria-current', 'page');
		await expect.element(dashboard()).toHaveAttribute('aria-expanded', 'false');
	});
});

describe('rail item edge cases', () => {
	const item = (name: string) => page.getByRole('button', { name });

	it('does not touch the sidebar when a disabled item is clicked', async () => {
		render(Harness);

		await item('Archive').click({ force: true });

		await expect.element(field('open')).toHaveTextContent('true');
		await expect.element(field('section')).toHaveTextContent('inbox');
	});

	it('does not touch the sidebar when a disabled item with a page and a section is clicked', async () => {
		render(Combined, { open: false });

		document
			.querySelector('[aria-label="Reports"]')!
			.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));

		await expect.element(field('open')).toHaveTextContent('false');
		await expect.element(field('page')).toHaveTextContent('dashboard');
	});

	it('keeps an item pressed after a click when there is no sidebar to close', async () => {
		render(Harness, { sidebar: false });

		await item('Inbox').click();
		await item('Inbox').click();

		await expect.element(item('Inbox')).toHaveAttribute('aria-pressed', 'true');
		await expect.element(item('Inbox')).not.toHaveAttribute('aria-controls');
		await item('Projects').click();
		await expect.element(item('Projects')).toHaveAttribute('aria-pressed', 'true');
		await expect.element(item('Inbox')).toHaveAttribute('aria-pressed', 'false');
	});

	it('toggles with Enter and Space from the keyboard', async () => {
		render(Harness);

		(item('Projects').element() as HTMLElement).focus();
		await userEvent.keyboard('{Enter}');
		await expect.element(field('section')).toHaveTextContent('projects');
		await expect.element(field('open')).toHaveTextContent('true');

		await userEvent.keyboard(' ');
		await expect.element(field('open')).toHaveTextContent('false');
		await userEvent.keyboard('{Enter}');
		await expect.element(field('open')).toHaveTextContent('true');
	});

	it('calls the click handler once per click, whatever the sidebar does', async () => {
		const onclick = vi.fn();
		render(Combined, { onclick });

		await page.getByRole('link', { name: 'Dashboard' }).click();
		await page.getByRole('link', { name: 'Dashboard' }).click();

		expect(onclick).toHaveBeenCalledTimes(2);
	});

	it('follows the sidebar opened from outside', async () => {
		render(Harness, { open: false });

		await expect.element(item('Inbox')).toHaveAttribute('aria-pressed', 'false');
		await page.getByRole('button', { name: 'Set open' }).click();

		await expect.element(item('Inbox')).toHaveAttribute('aria-pressed', 'true');
	});

	it('follows the sidebar closed from the toggle', async () => {
		render(Harness, { railToggle: true });

		await toggle().click();

		await expect.element(item('Inbox')).toHaveAttribute('aria-pressed', 'false');
	});

	it('gives a link without a section neither a pressed nor an expanded state', async () => {
		render(Harness);

		const help = page.getByRole('link', { name: 'Help' });
		await expect.element(help).not.toHaveAttribute('aria-pressed');
		await expect.element(help).not.toHaveAttribute('aria-expanded');
		await expect.element(help).not.toHaveAttribute('aria-controls');
	});

	it('does not mark a page link current unless it is active', async () => {
		render(Combined);

		await page.getByRole('link', { name: 'Settings' }).click();

		await expect
			.element(page.getByRole('link', { name: 'Dashboard' }))
			.not.toHaveAttribute('aria-current');
		await expect
			.element(page.getByRole('link', { name: 'Settings' }))
			.toHaveAttribute('aria-current', 'page');
		await expect
			.element(page.getByRole('link', { name: 'Dashboard' }))
			.toHaveAttribute('aria-expanded', 'true');
	});

	it('opens the floating sidebar of a narrow shell and loses the pressed state with the scrim', async () => {
		render(Harness, { width: '24rem', open: false });

		await item('Projects').click();
		await expect.element(item('Projects')).toHaveAttribute('aria-pressed', 'true');
		await expect.element(page.getByRole('button', { name: 'New project' })).toBeVisible();

		document.querySelector<HTMLElement>('.scrim')!.click();

		await expect.element(item('Projects')).toHaveAttribute('aria-pressed', 'false');
		await expect.element(field('open')).toHaveTextContent('false');
	});
});

describe('rail item active override', () => {
	it('presses a section item flagged active even when its section is not on display', async () => {
		render(RailActive, { active: true });

		await expect
			.element(page.getByRole('button', { name: 'Projects' }))
			.toHaveAttribute('aria-pressed', 'true');
	});

	it('does not press a section item flagged inactive on its section', async () => {
		render(RailActive, { active: false, section: 'projects' });

		await expect
			.element(page.getByRole('button', { name: 'Projects' }))
			.toHaveAttribute('aria-pressed', 'false');
	});

	it('leaves an item without a section as a plain button', async () => {
		const onhelp = vi.fn();
		render(RailActive, { onhelp });
		const help = page.getByRole('button', { name: 'Help' });

		await expect.element(help).not.toHaveAttribute('aria-pressed');
		await expect.element(help).not.toHaveAttribute('aria-controls');
		await help.click();

		expect(onhelp).toHaveBeenCalledOnce();
		await expect
			.element(page.getByRole('button', { name: 'Inbox' }))
			.toHaveAttribute('aria-pressed', 'true');
	});
});
