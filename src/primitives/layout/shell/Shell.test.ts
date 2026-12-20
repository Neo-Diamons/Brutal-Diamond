import { cdp, page } from 'vitest/browser';
import { afterEach, describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { mount, type Component } from 'svelte';

import '#lib/styles/index.css';
import { MODES, THEMES, setMode, setTheme } from '#lib/styles/theming/theme';
import Harness from '#lib/primitives/layout/LayoutHarness.test.svelte';
import ShellMain from './ShellMain.svelte';
import RailRoot from '#lib/primitives/layout/rail/RailRoot.svelte';
import RailItem from '#lib/primitives/layout/rail/RailItem.svelte';
import SidebarRoot from '#lib/primitives/layout/sidebar/SidebarRoot.svelte';
import SidebarSection from '#lib/primitives/layout/sidebar/SidebarSection.svelte';
import SidebarToggle from '#lib/primitives/layout/sidebar/SidebarToggle.svelte';

const rail = () => page.getByRole('navigation', { name: 'Sections' });
const sidebar = () => page.getByRole('navigation', { name: 'Navigation', exact: true });
const toggle = () => page.getByRole('button', { name: 'Toggle navigation' });
const collapsedSidebar = () => page.getByTestId('sidebar');

afterEach(async () => {
	await setTheme('base');
	await setMode(null);
});

describe('landmarks', () => {
	it('exposes a labelled nav per region and one main', async () => {
		render(Harness);

		await expect.element(rail()).toBeVisible();
		await expect.element(sidebar()).toBeVisible();
		await expect.element(page.getByRole('main')).toBeVisible();
		expect(page.getByRole('navigation').elements()).toHaveLength(2);
	});

	it('names the toggle and ties it to the sidebar it controls', async () => {
		render(Harness);

		const sidebarId = sidebar().element().id;

		await expect.element(toggle()).toHaveAttribute('aria-controls', sidebarId);
		await expect.element(toggle()).toHaveAttribute('aria-expanded', 'true');
	});

	it('ties the toggle to the rail when there is no sidebar', async () => {
		render(Harness, { sidebar: false });

		await expect.element(toggle()).toHaveAttribute('aria-controls', rail().element().id);
	});

	it('omits aria-controls when the layout has no navigation', async () => {
		render(Harness, { rail: false, sidebar: false });

		await expect.element(toggle()).not.toHaveAttribute('aria-controls');
	});
});

describe('reduced motion', () => {
	afterEach(async () => {
		await cdp().send('Emulation.setEmulatedMedia', { features: [] });
	});

	it('shortens the sidebar transition when the user prefers reduced motion', async () => {
		await cdp().send('Emulation.setEmulatedMedia', {
			features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }]
		});
		render(Harness);
		const element = sidebar().element();
		const normal = getComputedStyle(element).transitionDuration;

		await cdp().send('Emulation.setEmulatedMedia', {
			features: [{ name: 'prefers-reduced-motion', value: 'reduce' }]
		});

		const reduced = getComputedStyle(element).transitionDuration;
		expect(parseFloat(normal)).toBeGreaterThan(parseFloat(reduced));
		expect(parseFloat(reduced)).toBeLessThanOrEqual(0.01);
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

describe('Main', () => {
	it('scrolls the main area on its own', async () => {
		render(Harness);
		const main = page.getByRole('main').element() as HTMLElement;
		const filler = document.createElement('div');
		filler.style.height = '80rem';
		main.append(filler);

		main.scrollTop = 200;

		expect(main.scrollTop).toBe(200);
		expect(document.documentElement.scrollTop).toBe(0);
	});
});

describe('parts outside Layout.Root', () => {
	it.each([
		['Rail.Root', RailRoot],
		['Sidebar.Root', SidebarRoot],
		['Sidebar.Section', SidebarSection],
		['Rail.Item', RailItem],
		['Shell.Main', ShellMain],
		['Sidebar.Toggle', SidebarToggle]
	] as const)('throws when %s has no enclosing Shell', (name, component) => {
		const target = document.createElement('div');
		const props = { label: 'x', value: 'x' };

		expect(() => mount(component as Component<typeof props>, { target, props })).toThrow(
			`${name} must be used inside Shell`
		);
	});
});

describe.each(THEMES)('layout in the %s theme', (theme) => {
	describe.each(MODES)('%s mode', (mode) => {
		it('draws the rail and the sidebar', async () => {
			await setTheme(theme);
			await setMode(mode);
			render(Harness);

			for (const region of [rail(), sidebar()]) {
				await expect.element(region).toBeVisible();
				const style = getComputedStyle(region.element());
				expect(style.borderInlineEndStyle).toBe('solid');
				expect(style.backgroundColor).not.toBe('rgba(0, 0, 0, 0)');
			}
		});

		it('collapses and expands the sidebar', async () => {
			await setTheme(theme);
			await setMode(mode);
			render(Harness);

			await toggle().click();
			await expect.element(collapsedSidebar()).not.toBeVisible();

			await toggle().click();
			await expect.element(sidebar()).toBeVisible();
		});
	});

	it('follows the border width of the theme', async () => {
		await setTheme(theme);
		render(Harness);

		const width = getComputedStyle(sidebar().element()).borderInlineEndWidth;
		const thin = getComputedStyle(document.documentElement)
			.getPropertyValue('--border-width-thin')
			.trim();

		expect(parseFloat(width)).toBe(parseFloat(thin || '1'));
	});

	it('casts a shadow only where the theme has an offset', async () => {
		await setTheme(theme);
		render(Harness);

		const shadow = getComputedStyle(rail().element()).boxShadow;

		if (theme === 'neo-brutalism') expect(shadow).not.toBe('none');
		else expect(shadow).toBe('none');
	});
});

describe('narrow shell', () => {
	it('keeps the rail at the side and floats the open sidebar after it', async () => {
		render(Harness, { width: '24rem' });

		await expect.element(sidebar()).toBeVisible();
		const side = sidebar().element().getBoundingClientRect();
		const railBox = rail().element().getBoundingClientRect();
		const main = page.getByRole('main').element().getBoundingClientRect();

		expect(railBox.height).toBeGreaterThan(railBox.width);
		expect(Math.round(side.top)).toBe(Math.round(main.top));
		expect(side.left).toBeGreaterThanOrEqual(railBox.right - 1);
		expect(main.left).toBeLessThanOrEqual(railBox.right + 1);
	});

	it('still collapses and expands the sidebar with the toggle', async () => {
		render(Harness, { width: '24rem', railToggle: true });

		await toggle().click();
		await expect.element(collapsedSidebar()).not.toBeVisible();
		await toggle().click();

		await expect.element(sidebar()).toBeVisible();
	});

	it('closes the floating sidebar when the content beside it is clicked', async () => {
		render(Harness, { width: '24rem', railToggle: true });
		await expect.element(sidebar()).toBeVisible();

		const panel = sidebar().element().getBoundingClientRect();
		const scrim = document.querySelector<HTMLElement>('.scrim')!;
		const box = scrim.getBoundingClientRect();
		expect(box.right).toBeGreaterThan(panel.right);
		scrim.click();

		await expect.element(toggle()).toHaveAttribute('aria-expanded', 'false');
	});

	it('has no scrim on a wide shell', async () => {
		render(Harness, { width: '64rem' });
		const scrim = document.querySelector<HTMLElement>('.scrim')!;
		expect(getComputedStyle(scrim).display).toBe('none');
	});

	it('floats the sidebar over the main content instead of squeezing it', async () => {
		render(Harness, { width: '30rem' });

		const main = page.getByRole('main').element().getBoundingClientRect();
		const panel = sidebar().element().getBoundingClientRect();

		expect(panel.width).toBeGreaterThan(0);
		expect(Math.round(main.width)).toBeGreaterThan(Math.round(panel.width));
	});

	it('keeps the sidebar inside a shell narrower than its width', async () => {
		render(Harness, { width: '18rem' });

		const shell = page.getByRole('main').element().parentElement!.getBoundingClientRect();
		const panel = sidebar().element().getBoundingClientRect();

		expect(panel.left).toBeGreaterThanOrEqual(shell.left);
		expect(panel.right).toBeLessThanOrEqual(shell.right + 1);
	});
});
