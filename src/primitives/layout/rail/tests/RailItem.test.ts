import { page, userEvent } from 'vitest/browser';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import '#lib/styles/index.css';
import Harness from '#lib/primitives/layout/tests/harness/Layout.test.svelte';
import Combined from './harness/RailCombined.test.svelte';
import RailActive from './harness/RailActive.test.svelte';
import { toggle, field } from './helpers';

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
