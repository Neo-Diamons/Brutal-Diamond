import { cdp, page, userEvent } from 'vitest/browser';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from 'vitest-browser-svelte';
import { mount, type Component } from 'svelte';

import '#lib/styles/index.css';
import { MODES, THEMES, setMode, setTheme } from '#lib/styles/theming/theme';
import Harness from '#lib/primitives/layout/LayoutHarness.test.svelte';
import Modal from './ShellModal.test.svelte';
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

describe('narrow shell edge cases', () => {
	const scrim = () => document.querySelector<HTMLElement>('.scrim')!;
	const resize = (width: string) => {
		(rail().element().closest('[style*="width"]') as HTMLElement).style.width = width;
	};

	it('floats the sidebar just under 40rem and sits beside it from 40rem', async () => {
		render(Harness, { width: '39.9rem' });
		expect(getComputedStyle(scrim()).display).toBe('block');

		resize('40rem');
		await expect.poll(() => getComputedStyle(scrim()).display).toBe('none');

		resize('39.9rem');
		await expect.poll(() => getComputedStyle(scrim()).display).toBe('block');
	});

	it('squeezes the main area on a wide shell instead of floating over it', async () => {
		render(Harness, { width: '64rem' });

		const main = page.getByRole('main').element().getBoundingClientRect();
		const panel = sidebar().element().getBoundingClientRect();

		expect(main.left).toBeGreaterThanOrEqual(panel.right - 1);
	});

	it('shows no scrim while the sidebar is closed', async () => {
		render(Harness, { width: '24rem', open: false });

		expect(getComputedStyle(scrim()).display).toBe('none');
	});

	it('shows the scrim again when the sidebar is reopened', async () => {
		render(Harness, { width: '24rem', open: false });

		await page.getByRole('button', { name: 'Set open' }).click();

		expect(getComputedStyle(scrim()).display).toBe('block');
	});

	it('keeps the scrim out of the accessibility tree and the tab order', async () => {
		render(Harness, { width: '24rem' });

		expect(scrim().getAttribute('aria-hidden')).toBe('true');
		expect(scrim().tabIndex).toBe(-1);
		expect(page.getByRole('button', { name: '' }).elements()).toHaveLength(0);
	});

	it('paints the scrim with --layout-scrim-bg', async () => {
		render(Harness, { width: '24rem' });

		page.getByTestId('root').element().style.setProperty('--layout-scrim-bg', 'rgb(1, 2, 3)');

		await expect.poll(() => getComputedStyle(scrim()).backgroundColor).toBe('rgb(1, 2, 3)');
	});

	it('closes the sidebar for good: another click on the scrim area does nothing', async () => {
		render(Harness, { width: '24rem' });

		scrim().click();
		await expect.element(page.getByTestId('open')).toHaveTextContent('false');
		scrim().click();

		await expect.element(page.getByTestId('open')).toHaveTextContent('false');
	});
});

describe('regions mounted and unmounted', () => {
	it('keeps the toggle tied to the sidebar when the rail goes away', async () => {
		render(Harness, { railToggle: false });

		await page.getByRole('button', { name: 'Remove rail' }).click();

		await expect.element(toggle()).toHaveAttribute('aria-controls', sidebar().element().id);
	});

	it('ties the toggle back to the rail when the sidebar goes away', async () => {
		render(Harness);

		await page.getByRole('button', { name: 'Remove sidebar' }).click();

		await expect.element(toggle()).toHaveAttribute('aria-controls', rail().element().id);
	});

	it('drops aria-controls from the rail items when the sidebar goes away', async () => {
		render(Harness);

		await page.getByRole('button', { name: 'Remove sidebar' }).click();

		await expect
			.element(page.getByRole('button', { name: 'Inbox' }))
			.not.toHaveAttribute('aria-controls');
	});

	it('still selects a section of the rail after the sidebar goes away', async () => {
		render(Harness);

		await page.getByRole('button', { name: 'Remove sidebar' }).click();
		await page.getByRole('button', { name: 'Projects' }).click();

		await expect.element(page.getByTestId('section')).toHaveTextContent('projects');
	});
});

describe('a sidebar that unmounts while open', () => {
	const main = () => ({
		element: () => page.getByRole('main', { includeHidden: true }).element() as HTMLElement
	});

	it('hands the page back on a narrow shell', async () => {
		render(Harness, { width: '24rem' });
		await expect.element(sidebar()).toBeVisible();
		expect(main().element().inert).toBe(true);

		await page.getByRole('button', { name: 'Remove sidebar' }).click();

		await expect.poll(() => main().element().inert).toBe(false);
	});

	it('keeps the main content usable on a wide shell', async () => {
		render(Harness, { width: '64rem' });

		await page.getByRole('button', { name: 'Remove sidebar' }).click();

		expect(main().element().inert).toBe(false);
	});

	it('leaves no floating state behind when it was already closed', async () => {
		render(Harness, { width: '24rem', open: false });

		await page.getByRole('button', { name: 'Remove sidebar' }).click();

		expect(main().element().inert).toBe(false);
	});

	it('still lets the rail select sections without a sidebar', async () => {
		render(Harness, { width: '24rem' });
		await page.getByRole('button', { name: 'Remove sidebar' }).click();

		await page.getByRole('button', { name: 'Projects' }).click();

		await expect.element(page.getByTestId('section')).toHaveTextContent('projects');
		expect(main().element().inert).toBe(false);
	});

	it('floats again, and makes the content inert again, when a sidebar is mounted back', async () => {
		render(Harness, { width: '24rem', sidebar: false, open: true });
		expect(main().element().inert).toBe(false);

		cleanup();
		render(Harness, { width: '24rem' });

		await expect.element(sidebar()).toBeVisible();
		expect(main().element().inert).toBe(true);
	});

	it('does not let a stale sidebar remove the region of its replacement', async () => {
		render(Harness, { width: '24rem' });
		await expect.element(toggle()).toHaveAttribute('aria-controls', sidebar().element().id);

		await page.getByRole('button', { name: 'Remove rail' }).click();

		await expect.element(toggle()).toHaveAttribute('aria-controls', sidebar().element().id);
	});

	it('closes the scrim along with the sidebar', async () => {
		render(Harness, { width: '24rem' });

		await page.getByRole('button', { name: 'Remove sidebar' }).click();

		const scrim = page.getByTestId('root').element().querySelector('.scrim') as HTMLElement;
		await expect.poll(() => getComputedStyle(scrim).display).toBe('none');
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

describe('closing the floating sidebar from the keyboard', () => {
	it('closes the floating sidebar with Escape', async () => {
		render(Harness, { width: '24rem', railToggle: true });
		toggle().element().focus();

		await userEvent.keyboard('{Escape}');

		await expect.element(page.getByTestId('open')).toHaveTextContent('false');
		await expect.element(toggle()).toHaveAttribute('aria-expanded', 'false');
	});

	it('gives the focus back to the control that opens the sidebar', async () => {
		render(Harness, { width: '24rem', railToggle: true });
		(page.getByRole('searchbox', { name: 'Search' }).element() as HTMLElement).focus();

		await userEvent.keyboard('{Escape}');

		await expect.element(toggle()).toHaveFocus();
	});

	it('leaves a sidebar beside the content alone on Escape', async () => {
		render(Harness, { width: '64rem', railToggle: true });
		toggle().element().focus();

		await userEvent.keyboard('{Escape}');

		await expect.element(page.getByTestId('open')).toHaveTextContent('true');
	});

	it('ignores Escape when the sidebar is already closed', async () => {
		render(Harness, { width: '24rem', open: false, railToggle: true });
		toggle().element().focus();

		await userEvent.keyboard('{Escape}');

		await expect.element(page.getByTestId('open')).toHaveTextContent('false');
	});

	it('ignores an Escape that something else already handled', async () => {
		render(Harness, { width: '24rem', railToggle: true });
		const stop = (event: Event) => event.preventDefault();
		toggle().element().addEventListener('keydown', stop);
		toggle().element().focus();

		await userEvent.keyboard('{Escape}');

		await expect.element(page.getByTestId('open')).toHaveTextContent('true');
	});
});

describe('the floating sidebar as a modal', () => {
	const main = () => page.getByRole('main');
	const isInert = (locator: { element: () => Element }) => (locator.element() as HTMLElement).inert;
	const frame = () => page.getByTestId('frame').element() as HTMLElement;
	const settle = () => new Promise((resolve) => setTimeout(resolve, 600));

	describe('inert content', () => {
		it('makes the main content inert while the sidebar floats over it', async () => {
			render(Harness, { width: '24rem' });

			await expect.poll(() => isInert(main())).toBe(true);
		});

		it('leaves the main content usable on a wide shell', async () => {
			render(Harness, { width: '64rem' });
			await settle();

			expect(isInert(main())).toBe(false);
		});

		it('leaves the main content usable once the sidebar is closed', async () => {
			render(Harness, { width: '24rem', railToggle: true });
			await expect.poll(() => isInert(main())).toBe(true);

			await toggle().click();

			await expect.poll(() => isInert(main())).toBe(false);
		});

		it('leaves the main content usable while the sidebar starts closed', async () => {
			render(Harness, { width: '24rem', open: false });
			await settle();

			expect(isInert(main())).toBe(false);
		});

		it('follows the width of the shell', async () => {
			render(Harness, { width: '64rem' });
			const wrapper = rail().element().closest('[style*="width"]') as HTMLElement;

			wrapper.style.width = '24rem';
			await expect.poll(() => isInert(main())).toBe(true);
			wrapper.style.width = '64rem';
			await expect.poll(() => isInert(main())).toBe(false);
		});

		it('inerts the main content from 39.9rem and not from 40rem', async () => {
			render(Harness, { width: '39.9rem' });
			await expect.poll(() => isInert(main())).toBe(true);

			(rail().element().closest('[style*="width"]') as HTMLElement).style.width = '40rem';

			await expect.poll(() => isInert(main())).toBe(false);
		});

		it('keeps the rail and the sidebar usable while it floats', async () => {
			render(Harness, { width: '24rem' });
			await expect.poll(() => isInert(main())).toBe(true);

			expect(isInert(rail())).toBe(false);
			expect(isInert(sidebar())).toBe(false);
			await page.getByRole('button', { name: 'Projects' }).click();
			await expect.element(page.getByTestId('section')).toHaveTextContent('projects');
		});

		it('works in a shell without a main area', async () => {
			render(Modal, { main: false, open: true });
			await settle();

			await expect.element(sidebar()).toBeVisible();
		});

		it('cannot reach a toggle placed in the main area while the sidebar floats', async () => {
			render(Modal, { open: true });
			await expect.poll(() => isInert(main())).toBe(true);

			expect(toggle().element().closest('[inert]')).toBe(main().element());
		});
	});

	describe('focus into the sidebar', () => {
		it('moves in when the toggle opens it', async () => {
			render(Harness, { width: '24rem', railToggle: true, open: false });
			toggle().element().focus();

			await toggle().click();

			await expect.element(page.getByRole('searchbox', { name: 'Search' })).toHaveFocus();
		});

		it('moves in again each time it opens', async () => {
			render(Harness, { width: '24rem', railToggle: true, open: false });

			await toggle().click();
			await expect.element(page.getByRole('searchbox', { name: 'Search' })).toHaveFocus();
			await toggle().click();
			await expect.element(page.getByTestId('open')).toHaveTextContent('false');
			await toggle().click();

			await expect.element(page.getByRole('searchbox', { name: 'Search' })).toHaveFocus();
		});

		it('stays put when the sidebar is open from the start', async () => {
			render(Modal, { open: true });
			const outside = page.getByRole('button', { name: 'Outside' }).element() as HTMLElement;
			outside.focus();
			await settle();

			expect(document.activeElement).toBe(outside);
		});

		it('stays put when it is opened from outside the shell', async () => {
			render(Harness, { width: '24rem', open: false });
			const outside = page.getByRole('button', { name: 'Set open' }).element() as HTMLElement;
			outside.focus();

			outside.click();
			await expect.element(page.getByTestId('open')).toHaveTextContent('true');
			await settle();

			expect(document.activeElement).toBe(outside);
		});

		it('stays on the toggle of a wide shell', async () => {
			render(Harness, { width: '64rem', railToggle: true, open: false });

			await toggle().click();
			await expect.element(page.getByTestId('open')).toHaveTextContent('true');
			await settle();

			await expect.element(toggle()).toHaveFocus();
		});

		it('stays put when the shell becomes narrow with the sidebar open', async () => {
			render(Harness, { width: '64rem', railToggle: true });
			toggle().element().focus();

			(rail().element().closest('[style*="width"]') as HTMLElement).style.width = '24rem';
			await expect.poll(() => isInert(main())).toBe(true);
			await settle();

			await expect.element(toggle()).toHaveFocus();
		});

		it('gives up quietly when the sidebar has nothing to focus', async () => {
			const errors: unknown[] = [];
			const onError = (event: ErrorEvent) => errors.push(event.error);
			window.addEventListener('error', onError);
			render(Modal, { focusable: false });
			const item = page.getByRole('button', { name: 'Inbox' });

			await item.click();
			await settle();

			window.removeEventListener('error', onError);
			expect(errors).toHaveLength(0);
			expect(document.activeElement).toBe(item.element());
		});

		it('stops asking for frames after about thirty tries', async () => {
			const frames = vi.spyOn(window, 'requestAnimationFrame');
			render(Modal, { focusable: false });
			await page.getByRole('button', { name: 'Inbox' }).click();
			const before = frames.mock.calls.length;

			await new Promise((resolve) => setTimeout(resolve, 1500));

			expect(frames.mock.calls.length - before).toBeLessThanOrEqual(32);
			frames.mockRestore();
		});

		it('stops trying once the shell is gone', async () => {
			const errors: unknown[] = [];
			const onError = (event: ErrorEvent) => errors.push(event.error);
			window.addEventListener('error', onError);
			render(Modal, { focusable: false });

			await page.getByRole('button', { name: 'Inbox' }).click();
			cleanup();
			await settle();

			window.removeEventListener('error', onError);
			expect(errors).toHaveLength(0);
		});
	});

	describe('closing and the focus', () => {
		it('closes with Escape from the toggle', async () => {
			render(Harness, { width: '24rem', railToggle: true });
			toggle().element().focus();

			await userEvent.keyboard('{Escape}');

			await expect.element(page.getByTestId('open')).toHaveTextContent('false');
			await expect.element(toggle()).toHaveAttribute('aria-expanded', 'false');
		});

		it('gives the focus back to the toggle when Escape is pressed inside the sidebar', async () => {
			render(Harness, { width: '24rem', railToggle: true });
			(page.getByRole('searchbox', { name: 'Search' }).element() as HTMLElement).focus();

			await userEvent.keyboard('{Escape}');

			await expect.element(toggle()).toHaveFocus();
		});

		it('gives the focus back when the scrim closes the sidebar', async () => {
			render(Harness, { width: '24rem', railToggle: true });
			(page.getByRole('searchbox', { name: 'Search' }).element() as HTMLElement).focus();

			document.querySelector<HTMLElement>('.scrim')!.focus();
			document.querySelector<HTMLElement>('.scrim')!.click();

			await expect.element(toggle()).toHaveFocus();
			await expect.element(page.getByTestId('open')).toHaveTextContent('false');
		});

		it('keeps the focus on the toggle when the toggle closes the sidebar', async () => {
			render(Harness, { width: '24rem', railToggle: true });

			await toggle().click();

			await expect.element(toggle()).toHaveFocus();
		});

		it('does not steal the focus when Escape is pressed with the focus outside the shell', async () => {
			render(Modal, { open: true });
			const outside = page.getByRole('button', { name: 'Outside' }).element() as HTMLElement;
			outside.focus();

			await userEvent.keyboard('{Escape}');

			expect(document.activeElement).toBe(outside);
			expect(frame().querySelector('.sidebar')!.getAttribute('data-state')).toBe('open');
		});

		it('keeps Escape from closing a wide sidebar', async () => {
			render(Modal, { width: '64rem', open: true });
			(page.getByRole('button', { name: 'Inbox' }).element() as HTMLElement).focus();

			await userEvent.keyboard('{Escape}');

			expect(frame().querySelector('.sidebar')!.getAttribute('data-state')).toBe('open');
		});
	});
});
