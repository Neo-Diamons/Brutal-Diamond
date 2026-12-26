import { page, userEvent } from 'vitest/browser';
import { afterEach, describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import '#lib/styles/index.css';
import Harness from '#lib/primitives/layout/tests/harness/Layout.test.svelte';
import { sidebar, field, frame, settle, dialog, link, dialogs, openSheet } from './helpers';

afterEach(() => {
	document.documentElement.removeAttribute('dir');
});

describe('opening and closing the sheet', () => {
	it('opens from a navbar item and focuses the sheet', async () => {
		render(Harness, { width: '24rem', navbar: true, open: false });

		await link('Projects').click();

		await expect.element(field('open')).toHaveTextContent('true');
		await expect.element(dialog()).toBeVisible();
		await expect.element(dialog()).toHaveFocus();
		await settle();
		await expect.element(dialog()).toHaveFocus();
	});

	it('keeps the focus on the sheet instead of moving it to a field inside', async () => {
		render(Harness, { width: '24rem', navbar: true, open: false });

		await link('Projects').click();
		await settle();

		expect(document.activeElement).toBe(dialog().element());
		expect(document.activeElement?.tagName).not.toBe('INPUT');
	});

	it('closes from the same navbar item', async () => {
		render(Harness, { width: '24rem', navbar: true, open: false });

		await link('Projects').click();
		await link('Projects').click();

		await expect.element(field('open')).toHaveTextContent('false');
		await expect.poll(() => dialog().element().hasAttribute('inert')).toBe(true);
	});

	it('closes with Escape and gives the focus back to the navbar item that opened it', async () => {
		render(Harness, { width: '24rem', navbar: true, open: false });
		await link('Projects').click();
		await expect.element(dialog()).toHaveFocus();

		await userEvent.keyboard('{Escape}');

		await expect.element(field('open')).toHaveTextContent('false');
		await expect.element(link('Projects')).toHaveFocus();
	});

	it('leaves no scrim to tap, since the full-height panel covers it', async () => {
		render(Harness, { width: '24rem', navbar: true });
		await openSheet();

		const scrim = page.getByRole('button', { name: 'Close Navigation' }).element();
		const box = scrim.getBoundingClientRect();
		const top = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);

		expect(top).not.toBe(scrim);
		expect(dialog().element().contains(top)).toBe(true);
	});

	it('is closed once by Escape, not twice', async () => {
		render(Harness, { width: '24rem', navbar: true, open: false });
		await link('Projects').click();

		await userEvent.keyboard('{Escape}');
		await settle();

		await expect.element(field('open')).toHaveTextContent('false');
		await expect.element(link('Projects')).toHaveFocus();
	});

	it('leaves the floating scrim of the shell out of the way', async () => {
		render(Harness, { width: '24rem', navbar: true });
		await expect.poll(dialogs).toBe(1);

		const scrim = document.querySelector<HTMLElement>('.layout > .scrim')!;

		expect(getComputedStyle(scrim).display).toBe('none');
	});

	it('keeps the main content inert while the sheet is open', async () => {
		render(Harness, { width: '24rem', navbar: true });
		await openSheet();

		await expect.poll(() => (page.getByRole('main').element() as HTMLElement).inert).toBe(true);
	});

	it('makes the main content usable again once the sheet is closed', async () => {
		render(Harness, { width: '24rem', navbar: true, open: false });
		await link('Projects').click();
		await link('Projects').click();

		await expect.poll(() => (page.getByRole('main').element() as HTMLElement).inert).toBe(false);
	});

	it('does not close on Escape pressed on a wide shell', async () => {
		render(Harness, { width: '64rem', navbar: true });
		(page.getByRole('button', { name: 'Inbox' }).element() as HTMLElement).focus();

		await userEvent.keyboard('{Escape}');
		await settle();

		await expect.element(field('open')).toHaveTextContent('true');
	});

	it('keeps the sidebar in sync with a toggle in the main area', async () => {
		render(Harness, { width: '24rem', navbar: true, open: false });

		await link('Projects').click();
		await expect.element(field('open')).toHaveTextContent('true');
		await userEvent.keyboard('{Escape}');

		await expect.element(field('open')).toHaveTextContent('false');
		await expect
			.element(page.getByRole('button', { name: 'Toggle navigation' }))
			.toHaveAttribute('aria-expanded', 'false');
	});
});

describe('the sheet and the open state of the sidebar', () => {
	const main = () => page.getByRole('main').element() as HTMLElement;
	const widen = () => (frame().style.width = '64rem');
	const narrow = () => (frame().style.width = '24rem');
	const search = () => page.getByRole('searchbox', { name: 'Search' });

	it('starts closed when a shell that asks for an open sidebar loads narrow', async () => {
		render(Harness, { width: '24rem', navbar: true });
		await settle();

		await expect.element(field('open')).toHaveTextContent('false');
		expect(document.querySelector('[role="dialog"]')!.hasAttribute('inert')).toBe(true);
		expect(main().inert).toBe(false);
	});

	it('closes an open sidebar when the shell narrows into a sheet, and opens it again when it widens', async () => {
		render(Harness, { width: '64rem', navbar: true });
		await expect.element(field('open')).toHaveTextContent('true');

		narrow();
		await expect.element(field('open')).toHaveTextContent('false');
		widen();

		await expect.element(field('open')).toHaveTextContent('true');
		await expect.element(sidebar()).toBeVisible();
	});

	it('keeps a sidebar the user opened as a sheet open when the shell widens', async () => {
		render(Harness, { width: '24rem', navbar: true });
		await link('Inbox').click();
		await expect.element(field('open')).toHaveTextContent('true');

		widen();
		await settle();

		await expect.element(field('open')).toHaveTextContent('true');
	});

	it('keeps a sidebar the user closed on a wide shell closed through a narrow spell', async () => {
		render(Harness, { width: '64rem', navbar: true, railToggle: true });
		await page.getByRole('button', { name: 'Toggle navigation' }).click();
		await expect.element(field('open')).toHaveTextContent('false');

		narrow();
		await settle();
		widen();
		await settle();

		await expect.element(field('open')).toHaveTextContent('false');
	});

	it('keeps a sidebar opened as a sheet open when it was closed before narrowing', async () => {
		render(Harness, { width: '64rem', navbar: true, railToggle: true });
		await page.getByRole('button', { name: 'Toggle navigation' }).click();
		await expect.element(field('open')).toHaveTextContent('false');

		narrow();
		await settle();
		await link('Inbox').click();
		await expect.element(field('open')).toHaveTextContent('true');
		widen();
		await settle();

		await expect.element(field('open')).toHaveTextContent('true');
	});

	it('keeps a sidebar that started closed closed through a narrow spell', async () => {
		render(Harness, { width: '64rem', navbar: true, open: false, shellOpen: false });

		narrow();
		await settle();
		widen();
		await settle();

		await expect.element(field('open')).toHaveTextContent('false');
	});

	it('does not close the sidebar of a narrow shell that has no navbar', async () => {
		render(Harness, { width: '24rem' });
		await settle();

		await expect.element(field('open')).toHaveTextContent('true');
	});

	it('keeps what the user typed when the shell crosses 40rem', async () => {
		render(Harness, { width: '64rem', navbar: true });
		await search().fill('draft');
		await expect.element(search()).toHaveValue('draft');

		narrow();
		await expect.element(field('open')).toHaveTextContent('false');
		await link('Inbox').click();
		await expect.element(sidebar()).toBeVisible();
		await expect.element(search()).toHaveValue('draft');

		widen();
		await expect.element(search()).toHaveValue('draft');
	});

	it('keeps a folded group folded when the shell crosses 40rem', async () => {
		render(Harness, { width: '64rem', navbar: true });
		const labels = page.getByRole('button', { name: 'Labels' });
		await labels.click();
		await expect.element(labels).toHaveAttribute('aria-expanded', 'false');

		narrow();
		await expect.element(field('open')).toHaveTextContent('false');
		await link('Inbox').click();
		await expect.element(sidebar()).toBeVisible();

		await expect.element(labels).toHaveAttribute('aria-expanded', 'false');
	});

	it('keeps the wrapper of the sidebar out of the grid so the sidebar is the grid item', async () => {
		render(Harness, { width: '64rem', navbar: true });
		await expect.element(sidebar()).toBeVisible();

		const host = sidebar().element().parentElement!;

		expect(host.className).toContain('host');
		expect(getComputedStyle(host).display).toBe('contents');
		expect(getComputedStyle(sidebar().element()).gridColumnStart).toBe('2');
	});

	it('keeps the same sidebar element on both sides of the breakpoint', async () => {
		render(Harness, { width: '64rem', navbar: true });
		const before = sidebar().element();

		narrow();
		await expect.element(field('open')).toHaveTextContent('false');
		await link('Inbox').click();
		await expect.element(sidebar()).toBeVisible();
		expect(sidebar().element()).toBe(before);

		widen();
		await expect.element(field('open')).toHaveTextContent('true');
		expect(sidebar().element()).toBe(before);
		await expect.poll(() => before.closest('[role="dialog"]')).toBeNull();
		await expect.poll(() => before.parentElement?.className).toContain('host');
	});
});
