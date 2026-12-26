import { cdp, page } from 'vitest/browser';
import { afterEach, describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { mount, type Component } from 'svelte';
import '#lib/styles/index.css';
import Harness from '#lib/primitives/layout/tests/harness/Layout.test.svelte';
import ShellMain from '#lib/primitives/layout/shell/ShellMain.svelte';
import RailRoot from '#lib/primitives/layout/rail/RailRoot.svelte';
import RailItem from '#lib/primitives/layout/rail/RailItem.svelte';
import SidebarRoot from '#lib/primitives/layout/sidebar/SidebarRoot.svelte';
import SidebarSection from '#lib/primitives/layout/sidebar/SidebarSection.svelte';
import SidebarToggle from '#lib/primitives/layout/sidebar/SidebarToggle.svelte';
import { sidebar, rail, toggle } from './helpers';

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

describe('right to left', () => {
	afterEach(() => {
		document.documentElement.removeAttribute('dir');
	});

	it('puts the rail on the right and the sidebar after it on a wide shell', async () => {
		document.documentElement.dir = 'rtl';
		render(Harness, { width: '64rem' });

		const railBox = rail().element().getBoundingClientRect();
		const panel = sidebar().element().getBoundingClientRect();
		const main = page.getByRole('main').element().getBoundingClientRect();

		expect(railBox.left).toBeGreaterThan(panel.left);
		expect(panel.right).toBeLessThanOrEqual(railBox.left + 1);
		expect(main.right).toBeLessThanOrEqual(panel.left + 1);
	});

	it('floats the sidebar to the left of the rail on a narrow shell', async () => {
		document.documentElement.dir = 'rtl';
		render(Harness, { width: '24rem' });

		const railBox = rail().element().getBoundingClientRect();
		const panel = sidebar().element().getBoundingClientRect();

		expect(panel.right).toBeLessThanOrEqual(railBox.left + 1);
	});
});
