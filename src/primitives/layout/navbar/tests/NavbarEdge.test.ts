import { page, userEvent } from 'vitest/browser';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { mount, type Component } from 'svelte';
import '#lib/styles/index.css';
import Edge from './harness/NavbarEdge.test.svelte';
import NavbarItem from '#lib/primitives/layout/navbar/NavbarItem.svelte';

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
