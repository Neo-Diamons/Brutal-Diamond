import { page, userEvent } from 'vitest/browser';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { createRawSnippet } from 'svelte';

import '#lib/styles/index.css';
import NavList from './harness/NavList.test.svelte';
import { NavList as Parts } from '#lib/primitives/nav-list';

const button = () => page.getByRole('button', { name: /Profile/ });
const link = () => page.getByRole('link', { name: /Profile/ });

describe('NavList', () => {
	it('names the landmark and the list, and describes the list', async () => {
		render(NavList);

		await expect.element(page.getByRole('navigation', { name: 'Settings' })).toBeVisible();
		const list = page.getByRole('list', { name: 'Account' });
		await expect.element(list).toHaveAccessibleDescription('Kept on this device.');
	});

	it('leaves the list unnamed and undescribed without a title or a footer', async () => {
		render(Parts.Group);

		const list = page.getByRole('list');
		await expect.element(list).not.toHaveAttribute('aria-labelledby');
		await expect.element(list).not.toHaveAttribute('aria-describedby');
	});

	it('keeps the icon out of the name of its item', async () => {
		const icon = createRawSnippet(() => ({ render: () => '<span>star</span>' }));
		render(NavList, { icon });

		await expect.element(page.getByText('star')).toBeVisible();
		await expect.element(page.getByRole('button')).toHaveAccessibleName('Profile');
	});

	it('is a button that calls onclick', async () => {
		const onclick = vi.fn();
		render(NavList, { onclick });

		await button().click();

		expect(onclick).toHaveBeenCalledOnce();
		await expect.element(button()).toHaveAttribute('type', 'button');
	});

	it('is a link with an href', async () => {
		render(NavList, { props: { href: '/profile', target: '_blank', rel: 'noreferrer' } });

		await expect.element(link()).toHaveAttribute('href', '/profile');
		await expect.element(link()).toHaveAttribute('target', '_blank');
		await expect.element(link()).toHaveAttribute('rel', 'noreferrer');
	});

	it('shows the description and the value', async () => {
		render(NavList, { description: 'Name and photo', value: 'Ada' });

		await expect.element(button().getByText('Name and photo')).toBeVisible();
		await expect.element(button().getByText('Ada')).toBeVisible();
	});

	it('marks the active item as the current page', async () => {
		render(NavList, { active: true });

		await expect.element(button()).toHaveAttribute('aria-current', 'page');
	});

	it('shows an arrow on links only, unless told otherwise', async () => {
		const { rerender } = await render(NavList, { href: '#profile' });
		const arrow = () => document.querySelector('.chevron');
		expect(arrow()).not.toBeNull();

		await rerender({ href: undefined });
		expect(arrow()).toBeNull();

		await rerender({ chevron: true });
		expect(arrow()).not.toBeNull();
	});

	it('colours a destructive label, unless the item is disabled', async () => {
		document.body.style.setProperty('--nav-list-item-destructive-fg', 'rgb(1, 2, 3)');
		try {
			const { rerender } = await render(NavList, { destructive: true });
			const color = () => getComputedStyle(page.getByText('Profile').element()).color;
			expect(color()).toBe('rgb(1, 2, 3)');

			await rerender({ disabled: true });

			expect(color()).not.toBe('rgb(1, 2, 3)');
		} finally {
			document.body.style.removeProperty('--nav-list-item-destructive-fg');
		}
	});

	it('does not fire onclick on a disabled button', async () => {
		const onclick = vi.fn();
		render(NavList, { disabled: true, onclick });

		await button().click({ force: true });

		await expect.element(button()).toBeDisabled();
		expect(onclick).not.toHaveBeenCalled();
	});

	it('blocks a disabled link and takes it out of the tab order', async () => {
		const onclick = vi.fn();
		render(NavList, { href: '#disabled-profile', disabled: true, onclick });

		await link().click({ force: true });
		await userEvent.tab();

		await expect.element(link()).toHaveAttribute('aria-disabled', 'true');
		await expect.element(link()).not.toHaveFocus();
		expect(onclick).not.toHaveBeenCalled();
		expect(location.hash).not.toBe('#disabled-profile');
	});
});
