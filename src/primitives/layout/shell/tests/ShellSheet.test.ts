import { page } from 'vitest/browser';
import { afterEach, describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import '#lib/styles/index.css';
import Harness from '#lib/primitives/layout/tests/harness/Layout.test.svelte';
import {
	navbar,
	sidebar,
	field,
	root,
	frame,
	settle,
	dialog,
	link,
	dialogs,
	openSheet
} from './helpers';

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

describe('the sheet before the page is interactive', () => {
	const layout = () => document.querySelector<HTMLElement>('.layout')!;
	const scrim = () => document.querySelector<HTMLElement>('.layout > .scrim')!;
	const bar = () => document.querySelector<HTMLElement>('.sidebar')!;

	it('puts the sidebar after the main content of a narrow shell without scripts', async () => {
		render(Harness, { width: '64rem', navbar: true });
		await expect.element(sidebar()).toBeVisible();

		const found: string[] = [];
		const walk = (rules: CSSRuleList) => {
			for (const rule of rules) {
				if (rule instanceof CSSMediaRule && rule.conditionText.includes('scripting: none')) {
					const css = [...rule.cssRules].map((inner) => inner.cssText).join('');
					found.push(css);
				} else if ('cssRules' in rule) walk(rule.cssRules as CSSRuleList);
			}
		};
		for (const sheet of document.styleSheets) walk(sheet.cssRules);
		expect(found.length).toBeGreaterThan(0);

		layout().setAttribute('data-narrow', '');
		bar().classList.add('narrow');
		const style = document.createElement('style');
		style.textContent = `@layer bd.components { ${found.join('')} }`;
		document.head.append(style);

		const main = page.getByRole('main').element().getBoundingClientRect();
		const panel = bar().getBoundingClientRect();
		const scrimDisplay = getComputedStyle(scrim()).display;
		style.remove();

		expect(Math.round(panel.top)).toBeGreaterThanOrEqual(Math.round(main.bottom));
		expect(Math.round(panel.right)).toBe(Math.round(main.right));
		expect(scrimDisplay).toBe('none');
	});

	it('leaves the floating sidebar of a narrow shell without a navbar alone', async () => {
		render(Harness, { width: '24rem' });
		await expect.element(sidebar()).toBeVisible();

		expect(layout().hasAttribute('data-sheet')).toBe(false);
		expect(getComputedStyle(bar()).display).not.toBe('none');
		expect(getComputedStyle(scrim()).display).toBe('block');
	});
});
