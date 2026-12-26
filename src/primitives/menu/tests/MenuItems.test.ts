import { page, userEvent } from 'vitest/browser';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { mount } from 'svelte';
import '#lib/styles/index.css';
import MenuNested from './harness/MenuNested.test.svelte';
import MenuRadioItem from '#lib/primitives/menu/MenuRadioItem.svelte';
import { trigger, item, openMenu } from './helpers';

describe('Menu toggle items', () => {
	it('switches a checkbox item and closes the menu', async () => {
		const onselect = vi.fn();
		render(MenuNested, { onselect });
		await trigger().click();

		const grid = page.getByRole('menuitemcheckbox', { name: 'Grid' });
		await expect.element(grid).toHaveAttribute('aria-checked', 'false');
		await grid.click();

		expect(onselect).toHaveBeenCalledWith('Grid');
		await expect.element(page.getByRole('menu')).not.toBeInTheDocument();

		await trigger().click();
		await expect
			.element(page.getByRole('menuitemcheckbox', { name: 'Grid' }))
			.toHaveAttribute('aria-checked', 'true');
	});

	it('toggles a checkbox item with Space', async () => {
		render(MenuNested);
		await openMenu();
		await userEvent.keyboard('{ArrowDown}');
		await expect.element(page.getByRole('menuitemcheckbox', { name: 'Grid' })).toHaveFocus();

		await userEvent.keyboard('{Enter}');
		await trigger().click();

		await expect
			.element(page.getByRole('menuitemcheckbox', { name: 'Grid' }))
			.toHaveAttribute('aria-checked', 'true');
	});

	it('chooses one radio item of a group', async () => {
		render(MenuNested);
		await trigger().click();

		const name = page.getByRole('menuitemradio', { name: 'Name' });
		const date = page.getByRole('menuitemradio', { name: 'Date' });
		await expect.element(page.getByRole('group', { name: 'Sort by' })).toBeVisible();
		await expect.element(name).toHaveAttribute('aria-checked', 'true');
		await expect.element(date).toHaveAttribute('aria-checked', 'false');

		await date.click();
		await trigger().click();

		await expect.element(name).toHaveAttribute('aria-checked', 'false');
		await expect.element(date).toHaveAttribute('aria-checked', 'true');
	});

	it('moves through the toggle items with the arrows', async () => {
		render(MenuNested);
		await openMenu();
		await userEvent.keyboard('{ArrowDown}{ArrowDown}');

		await expect.element(page.getByRole('menuitemradio', { name: 'Name' })).toHaveFocus();
	});
});

describe('Menu item separators', () => {
	const lineUnder = (name: string) => getComputedStyle(item(name).element()).borderBlockEndColor;

	it('draws a line under an item followed by a group or a sub-menu, but not under the last one', async () => {
		render(MenuNested);
		await trigger().click();

		const none = 'rgba(0, 0, 0, 0)';
		expect(lineUnder('Edit')).not.toBe(none);
		expect(
			getComputedStyle(page.getByRole('menuitemcheckbox', { name: 'Grid' }).element())
				.borderBlockEndColor
		).not.toBe(none);
		expect(lineUnder('Export')).not.toBe(none);
		expect(lineUnder('Last')).toBe(none);
	});
});

describe('Menu labels and shortcuts', () => {
	it('shows a label that no arrow key lands on', async () => {
		render(MenuNested);
		await openMenu();

		await expect.element(page.getByText('Signed in')).toBeVisible();
		await expect.element(item('Edit')).toHaveFocus();
	});

	it('shows the shortcut without adding it to the name', async () => {
		render(MenuNested);
		await trigger().click();

		await expect.element(page.getByText('⌘ + E')).toBeVisible();
		await expect.element(page.getByRole('menuitem', { name: 'Edit', exact: true })).toBeVisible();
	});

	it('matches typeahead against the text, not the shortcut', async () => {
		render(MenuNested);
		await openMenu();
		await userEvent.keyboard('e');

		await expect.element(item('Export')).toHaveFocus();
	});
});

describe('Menu.RadioItem outside a group', () => {
	it('explains that it needs Menu.RadioGroup', () => {
		const target = document.createElement('div');

		expect(() => mount(MenuRadioItem, { target, props: { value: 'a' } })).toThrow(
			'Menu.RadioItem must be used inside Menu.RadioGroup'
		);
	});
});
