import { page } from 'vitest/browser';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import '#lib/styles/index.css';
import NavbarHarness from './harness/Navbar.test.svelte';
import IconOnly from './harness/NavbarIconOnly.test.svelte';
import Minimal from './harness/NavbarMinimal.test.svelte';
import Buttons from './harness/NavbarButtons.test.svelte';
import { link } from './helpers';

describe('Navbar', () => {
	it('exposes a labelled navigation landmark with one list item per destination', async () => {
		render(NavbarHarness);

		await expect.element(page.getByRole('navigation', { name: 'Main' })).toBeVisible();
		expect(page.getByRole('listitem').elements()).toHaveLength(3);
	});

	it('renders each item as a link to its destination', async () => {
		render(NavbarHarness);

		await expect.element(link('Search')).toHaveAttribute('href', '#search');
	});

	it('marks only the active item as the current page', async () => {
		render(NavbarHarness);

		await expect.element(link('Home')).toHaveAttribute('aria-current', 'page');
		await expect.element(link('Search')).not.toHaveAttribute('aria-current');
	});

	it('moves the current page to the item that is clicked', async () => {
		render(NavbarHarness, { onclick: (event: MouseEvent) => event.preventDefault() });

		await link('Search').click();

		await expect.element(link('Search')).toHaveAttribute('aria-current', 'page');
		await expect.element(link('Home')).not.toHaveAttribute('aria-current');
		await expect.element(page.getByTestId('value')).toHaveTextContent('search');
	});

	it('does not select a disabled item', async () => {
		render(NavbarHarness);

		link('Inbox')
			.element()
			.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));

		await expect.element(link('Home')).toHaveAttribute('aria-current', 'page');
		await expect.element(link('Inbox')).not.toHaveAttribute('aria-current');
	});

	it('hides the icon from assistive technology', async () => {
		render(NavbarHarness);

		await expect.element(page.getByTestId('home-icon')).toBeInTheDocument();
		await expect.element(link('Home')).toHaveAccessibleName('Home');
	});

	it('shares the width equally between the items', async () => {
		render(NavbarHarness);

		const widths = page
			.getByRole('listitem')
			.elements()
			.map((item) => Math.round(item.getBoundingClientRect().width));
		expect(new Set(widths).size).toBe(1);
	});

	it('reports clicks of an enabled item', async () => {
		const onclick = vi.fn((event: MouseEvent) => event.preventDefault());
		render(NavbarHarness, { onclick });

		await link('Search').click();

		expect(onclick).toHaveBeenCalledOnce();
	});

	it('blocks a disabled item from navigating or reaching the consumer', async () => {
		const onclick = vi.fn();
		render(NavbarHarness, { onclick });

		const inbox = link('Inbox');
		await expect.element(inbox).toHaveAttribute('aria-disabled', 'true');
		await expect.element(inbox).toHaveAttribute('tabindex', '-1');

		inbox.element().dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));

		expect(onclick).not.toHaveBeenCalled();
		expect(location.hash).not.toBe('#inbox');
	});

	it('pins itself to the bottom of the viewport only when fixed', async () => {
		render(NavbarHarness, { fixed: true });

		const nav = page.getByRole('navigation', { name: 'Main' }).element();
		expect(getComputedStyle(nav).position).toBe('fixed');
		const rect = nav.getBoundingClientRect();
		expect(Math.round(rect.bottom)).toBe(window.innerHeight);
	});

	it('stays in the flow by default', async () => {
		render(NavbarHarness);

		const nav = page.getByRole('navigation', { name: 'Main' }).element();
		expect(getComputedStyle(nav).position).toBe('static');
	});

	it('names an icon-only item with its label', async () => {
		render(IconOnly);

		await expect.element(page.getByRole('link', { name: 'Home' })).toBeVisible();
		await expect
			.element(page.getByRole('link', { name: 'Home' }))
			.toHaveAttribute('aria-current', 'page');
		expect(page.getByRole('link', { name: 'Home' }).element().textContent?.trim()).toBe('');
	});
});

describe('Navbar stacking', () => {
	it('keeps every item on the same level except the current one, which sits above', async () => {
		render(NavbarHarness);
		const level = (name: string) =>
			getComputedStyle(page.getByRole('link', { name }).element()).zIndex;

		expect(level('Search')).toBe('0');
		expect(level('Inbox')).toBe('0');
		expect(level('Home')).toBe('1');

		await page.getByRole('link', { name: 'Search' }).hover();
		expect(level('Search')).toBe('0');
	});
});

describe('Navbar minimal content', () => {
	it('renders an empty landmark without items', async () => {
		render(Minimal, { mode: 'empty' });

		await expect.element(page.getByRole('navigation', { name: 'Minimal' })).toBeInTheDocument();
		expect(page.getByRole('listitem').elements()).toHaveLength(0);
	});

	it('renders a single item that fills the bar', async () => {
		render(Minimal, { mode: 'single' });
		const nav = page.getByRole('navigation', { name: 'Minimal' }).element();
		const item = page.getByRole('listitem').element();

		expect(Math.round(item.getBoundingClientRect().width)).toBe(
			Math.round(nav.getBoundingClientRect().width)
		);
	});

	it('renders an item with neither icon nor text as an empty link', async () => {
		render(Minimal, { mode: 'bare' });
		const bare = page.getByRole('link').element();

		expect(bare.getAttribute('href')).toBe('#bare');
		expect(bare.childElementCount).toBe(0);
		expect(bare.classList.contains('icon-only')).toBe(false);
	});
});

describe('Navbar buttons', () => {
	const button = (name: string) => page.getByRole('button', { name });

	it('renders an item without an href as a button', async () => {
		render(Buttons);

		expect(page.getByRole('link').elements()).toHaveLength(0);
		expect(page.getByRole('button').elements()).toHaveLength(3);
	});

	it('marks the selected button as current and moves it on click', async () => {
		render(Buttons);

		await expect.element(button('Home')).toHaveAttribute('aria-current', 'true');
		await button('Search').click();

		await expect.element(button('Search')).toHaveAttribute('aria-current', 'true');
		await expect.element(button('Home')).not.toHaveAttribute('aria-current');
		await expect.element(page.getByTestId('value')).toHaveTextContent('search');
	});

	it('does not select a disabled button', async () => {
		render(Buttons);

		await expect.element(button('Inbox')).toBeDisabled();
		button('Inbox')
			.element()
			.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));

		await expect.element(page.getByTestId('value')).toHaveTextContent('home');
	});
});
