import { page, userEvent } from 'vitest/browser';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { mount, type Component } from 'svelte';

import '#lib/styles/index.css';
import NavbarHarness from './harness/Navbar.test.svelte';
import Edge from './harness/NavbarEdge.test.svelte';
import NavbarItem from '#lib/primitives/layout/navbar/NavbarItem.svelte';
import IconOnly from './harness/NavbarIconOnly.test.svelte';
import Minimal from './harness/NavbarMinimal.test.svelte';
import Buttons from './harness/NavbarButtons.test.svelte';
import Adjacent from './harness/NavbarAdjacent.test.svelte';

const link = (name: string) => page.getByRole('link', { name });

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

describe('Navbar edge cases', () => {
	const link = (name: string) => page.getByRole('link', { name, exact: true });
	const current = () =>
		page
			.getByRole('link')
			.elements()
			.filter((element) => element.getAttribute('aria-current') === 'page')
			.map((element) => element.textContent?.trim());

	it('lets an explicit active override the selected value', async () => {
		render(Edge);

		expect(current()).toEqual(['Home', 'Pinned']);
	});

	it('leaves the selection alone when an item without a value is clicked', async () => {
		render(Edge);

		await link('No value').click();

		await expect.element(page.getByTestId('value')).toHaveTextContent('home');
		await expect.element(link('Home')).toHaveAttribute('aria-current', 'page');
	});

	it('names an item with text by that text and ignores its label', async () => {
		render(Edge);

		await expect.element(link('Text')).toBeVisible();
		await expect.element(page.getByRole('link', { name: 'Ignored' })).not.toBeInTheDocument();
		expect(link('Text').element().hasAttribute('aria-label')).toBe(false);
	});

	it('selects an item with the keyboard', async () => {
		render(Edge);

		link('Text').element().focus();
		await userEvent.keyboard('{Enter}');

		await expect.element(page.getByTestId('value')).toHaveTextContent('text');
	});

	it('takes a disabled item out of the tab order and announces it as disabled', async () => {
		render(Edge);
		const off = link('Off').element();

		expect(off.getAttribute('aria-disabled')).toBe('true');
		expect(off.tabIndex).toBe(-1);
	});

	it('keeps a disabled item unselected and never current', async () => {
		render(Edge);

		await link('Off').click({ force: true });

		await expect.element(page.getByTestId('value')).toHaveTextContent('home');
		await expect.element(link('Off')).not.toHaveAttribute('aria-current');
	});

	it('uses the id and class it is given', async () => {
		render(Edge, { id: 'custom-id', class: 'custom' });
		const nav = page.getByRole('navigation', { name: 'Edge' }).element();

		expect(nav.id).toBe('custom-id');
		expect(nav.classList.contains('custom')).toBe(true);
	});

	it('generates an id when none is given', async () => {
		render(Edge);

		expect(page.getByRole('navigation', { name: 'Edge' }).element().id).toMatch(
			/^bd-layout-navbar-/
		);
	});

	it('refuses to render an item outside a navbar', async () => {
		const props = { href: '#x' };

		expect(() =>
			mount(NavbarItem as Component<typeof props>, { target: document.body, props })
		).toThrow('Navbar.Item must be used inside Navbar.Root');
	});

	it('does not select a disabled item activated with the keyboard', async () => {
		render(Edge);

		link('Off').element().focus();
		await userEvent.keyboard('{Enter}');

		await expect.element(page.getByTestId('value')).toHaveTextContent('home');
		await expect.element(link('Off')).not.toHaveAttribute('aria-current');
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

describe('borders between current items', () => {
	const startColor = (name: string) =>
		getComputedStyle(link(name).element()).borderInlineStartColor;
	const endColor = (name: string) => getComputedStyle(link(name).element()).borderInlineEndColor;
	const clear = 'rgba(0, 0, 0, 0)';

	it('draws one line between two adjacent current items, not two', async () => {
		render(Adjacent, { first: true, second: true });

		expect(endColor('First')).not.toBe(clear);
		expect(startColor('Second')).toBe(clear);
	});

	it('keeps the outer borders of a run of current items', async () => {
		render(Adjacent, { first: true, second: true, third: true });

		expect(startColor('First')).not.toBe(clear);
		expect(startColor('Second')).toBe(clear);
		expect(startColor('Third')).toBe(clear);
		expect(endColor('Third')).not.toBe(clear);
	});

	it('keeps both borders of a current item beside an ordinary one', async () => {
		render(Adjacent, { first: false, second: true, third: false });

		expect(startColor('Second')).not.toBe(clear);
		expect(endColor('Second')).not.toBe(clear);
	});

	it('keeps the borders of two current items that are not adjacent', async () => {
		render(Adjacent, { first: true, second: false, third: true });

		expect(endColor('First')).not.toBe(clear);
		expect(startColor('Third')).not.toBe(clear);
	});
});

describe('the hover highlight of a navbar item', () => {
	it('only applies where the pointer can hover, so it does not stick after a tap', async () => {
		await render(NavbarHarness);

		const found: string[] = [];
		const walk = (rules: CSSRuleList, media: string) => {
			for (const rule of rules) {
				if (rule instanceof CSSStyleRule && /\.item[^ ,]*:hover/.test(rule.selectorText)) {
					if (rule.style.background.includes('--navbar-item-hover-bg')) found.push(media);
				}
				if ('cssRules' in rule) {
					const inner = rule instanceof CSSMediaRule ? rule.conditionText : media;
					walk(rule.cssRules as CSSRuleList, inner);
				}
			}
		};
		for (const sheet of document.styleSheets) walk(sheet.cssRules, '');

		expect(found).toEqual(['(hover: hover)']);
	});
});
