import { page, userEvent } from 'vitest/browser';
import { afterEach, describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';

import '#lib/styles/index.css';
import Harness from '#lib/primitives/layout/LayoutHarness.test.svelte';

const navbar = () => page.getByRole('navigation', { name: 'Quick links' });
const sidebar = () => page.getByRole('navigation', { name: 'Navigation', exact: true });
const dialog = () => page.getByRole('dialog', { name: 'Navigation' });
const link = (name: string) => navbar().getByRole('link', { name });
const field = (name: string) => page.getByTestId(name);
const root = () => page.getByTestId('root').element() as HTMLElement;
const frame = () => root().parentElement as HTMLElement;
const settle = () => new Promise((resolve) => setTimeout(resolve, 400));
const dialogs = () => document.querySelectorAll('[role="dialog"]').length;
const openSheet = async () => {
	await link('Inbox').click();
	await expect.element(field('open')).toHaveTextContent('true');
	await expect.element(sidebar()).toBeVisible();
	await settle();
};

afterEach(() => {
	document.documentElement.removeAttribute('dir');
});

describe('the sidebar as a sheet', () => {
	it('shows the sidebar in a full-height sheet above the navbar on a narrow shell', async () => {
		render(Harness, { width: '24rem', navbar: true });
		await openSheet();
		await expect.element(sidebar()).toBeVisible();

		const sheet = dialog().element().getBoundingClientRect();
		const shell = root().getBoundingClientRect();
		const bar = navbar().element().getBoundingClientRect();

		expect(dialog().element().contains(sidebar().element())).toBe(true);
		expect(Math.round(sheet.width)).toBe(Math.round(shell.width));
		expect(Math.round(sheet.top)).toBe(Math.round(shell.top));
		expect(Math.round(sheet.bottom)).toBeLessThanOrEqual(Math.round(bar.top));
		expect(Math.round(sidebar().element().getBoundingClientRect().width)).toBe(
			Math.round(shell.width)
		);
	});

	it('fills the whole first row, whatever the content', async () => {
		render(Harness, { width: '24rem', navbar: true });
		await openSheet();
		await expect.element(sidebar()).toBeVisible();

		const sheet = dialog().element().getBoundingClientRect();
		const main = page.getByRole('main').element().getBoundingClientRect();

		expect(Math.round(sheet.height)).toBe(Math.round(main.height));
	});

	it('names the sheet like the sidebar', async () => {
		render(Harness, { width: '24rem', navbar: true });
		await openSheet();

		await expect.element(dialog()).toBeInTheDocument();
		await expect.element(sidebar()).toBeInTheDocument();
	});

	it('keeps the section the navbar picked', async () => {
		render(Harness, { width: '24rem', navbar: true, open: false });

		await link('Projects').click();

		await expect.element(page.getByRole('button', { name: 'New project' })).toBeVisible();
		expect(page.getByRole('link', { name: 'All mail' }).elements()).toHaveLength(0);
	});

	it('is not a sheet on a wide shell', async () => {
		render(Harness, { width: '64rem', navbar: true });
		await settle();

		expect(dialogs()).toBe(0);
		await expect.element(sidebar()).toBeVisible();
	});

	it('is not a sheet on a narrow shell without a navbar', async () => {
		render(Harness, { width: '24rem' });
		await settle();

		expect(dialogs()).toBe(0);
		await expect.element(sidebar()).toBeVisible();
	});

	it('stays plain without a sheet when the shell has no sidebar', async () => {
		render(Harness, { width: '24rem', navbar: true, sidebar: false });
		await settle();

		expect(dialogs()).toBe(0);
	});

	it('switches from the floating sidebar to the sheet at 39.9rem and back at 40rem', async () => {
		render(Harness, { width: '40rem', navbar: true });
		await settle();
		expect(dialogs()).toBe(0);

		frame().style.width = '39.9rem';
		await expect.poll(dialogs).toBe(1);

		frame().style.width = '40rem';
		await expect.poll(dialogs).toBe(0);
		await expect.element(sidebar()).toBeVisible();
	});

	it('goes back to the floating sidebar when the navbar goes away', async () => {
		render(Harness, { width: '24rem', navbar: true });
		await expect.poll(dialogs).toBe(1);

		await page.getByRole('button', { name: 'Remove navbar' }).click();

		await expect.poll(dialogs).toBe(0);
		await expect.element(sidebar()).toBeVisible();
	});

	it('gives the sheet the shell open state it started with', async () => {
		render(Harness, { width: '24rem', navbar: true, open: false });
		await settle();

		expect(document.querySelector('[role="dialog"]')!.hasAttribute('inert')).toBe(true);
		await expect.element(field('open')).toHaveTextContent('false');
	});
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

describe('the sheet in other conditions', () => {
	it('slides the sidebar in from the start edge on a right to left shell', async () => {
		document.documentElement.dir = 'rtl';
		render(Harness, { width: '24rem', navbar: true });
		await openSheet();
		await expect.element(sidebar()).toBeVisible();

		const shell = root().getBoundingClientRect();
		const panel = sidebar().element().getBoundingClientRect();

		expect(Math.round(panel.left)).toBe(Math.round(shell.left));
		expect(Math.round(panel.right)).toBe(Math.round(shell.right));
	});

	it('keeps a link inside the sheet usable', async () => {
		render(Harness, { width: '24rem', navbar: true });
		await openSheet();

		await page.getByRole('link', { name: 'All mail' }).click();

		await expect.element(field('click')).toHaveTextContent('all-mail');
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

describe('the sheet before the page is interactive', () => {
	const layout = () => document.querySelector<HTMLElement>('.layout')!;
	const scrim = () => document.querySelector<HTMLElement>('.layout > .scrim')!;
	const bar = () => document.querySelector<HTMLElement>('.sidebar')!;

	it('hides the floating sidebar and its scrim until the shell has become a sheet', async () => {
		render(Harness, { width: '24rem', navbar: true });
		await link('Inbox').click();
		await expect.element(sidebar()).toBeVisible();

		const slot = bar().parentElement as HTMLElement;
		const host = [...layout().children].find((child) =>
			child.className.includes('host')
		) as HTMLElement;
		host.appendChild(bar());
		layout().removeAttribute('data-sheet');

		expect(getComputedStyle(bar()).display).toBe('none');
		expect(getComputedStyle(scrim()).display).toBe('none');

		layout().setAttribute('data-sheet', '');
		slot.appendChild(bar());

		expect(getComputedStyle(bar()).display).not.toBe('none');
	});

	it('applies that hiding only where scripting is enabled, so it does not trap a page without scripts', async () => {
		render(Harness, { width: '24rem', navbar: true });

		type Found = { text: string; conditions: string[] };
		const found: Found[] = [];
		const walk = (rules: CSSRuleList, conditions: string[]) => {
			for (const rule of rules) {
				const here = [...conditions];
				if (rule instanceof CSSMediaRule) here.push(`media ${rule.conditionText}`);
				if (rule instanceof CSSContainerRule) here.push(`container ${rule.conditionText}`);
				if (rule instanceof CSSStyleRule && rule.selectorText.includes(':not([data-sheet])')) {
					found.push({ text: rule.selectorText, conditions: here });
				}
				if ('cssRules' in rule) walk(rule.cssRules as CSSRuleList, here);
			}
		};
		for (const sheet of document.styleSheets) {
			try {
				walk(sheet.cssRules, []);
			} catch {
				continue;
			}
		}

		const hiding = found.filter(
			(rule) => rule.text.includes('.sidebar') || rule.text.includes('.scrim')
		);
		expect(hiding.length).toBeGreaterThan(0);
		for (const rule of hiding) {
			expect(rule.conditions.some((c) => c.includes('scripting: enabled'))).toBe(true);
			expect(rule.conditions.some((c) => c.startsWith('container'))).toBe(true);
		}
	});

	it('leaves the floating sidebar of a narrow shell without a navbar alone', async () => {
		render(Harness, { width: '24rem' });
		await expect.element(sidebar()).toBeVisible();

		expect(layout().hasAttribute('data-sheet')).toBe(false);
		expect(getComputedStyle(bar()).display).not.toBe('none');
		expect(getComputedStyle(scrim()).display).toBe('block');
	});
});
