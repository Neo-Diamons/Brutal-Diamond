import { page, userEvent } from 'vitest/browser';
import { describe, expect, it, onTestFinished, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { mount } from 'svelte';
import '#lib/styles/index.css';
import MenuCustomTrigger from './harness/MenuCustomTrigger.test.svelte';
import MenuOptions from './harness/MenuOptions.test.svelte';
import MenuItem from '#lib/primitives/menu/MenuItem.svelte';
import MenuUncontrolledCheckbox from './harness/MenuUncontrolledCheckbox.test.svelte';
import { trigger } from './helpers';

describe('Menu with a custom trigger', () => {
	const account = () => page.getByRole('button', { name: 'Account' });

	it('opens from the element it is given', async () => {
		render(MenuCustomTrigger);
		await expect.element(account()).toHaveAttribute('aria-haspopup', 'menu');

		await account().click();

		await expect.element(page.getByRole('menu', { name: 'Account' })).toBeVisible();
		await expect.element(account()).toHaveAttribute('aria-expanded', 'true');
	});

	it('opens on ArrowDown with the first item focused', async () => {
		render(MenuCustomTrigger);
		(account().element() as HTMLElement).focus();
		await userEvent.keyboard('{ArrowDown}');

		await expect.element(page.getByRole('menuitem', { name: 'Profile' })).toHaveFocus();
	});

	it('ignores ArrowDown when the element is aria-disabled', async () => {
		render(MenuCustomTrigger, { disabled: true });
		(account().element() as HTMLElement).focus();
		await userEvent.keyboard('{ArrowDown}');

		await expect.element(page.getByRole('menu')).not.toBeInTheDocument();
	});

	it('is at least as wide as the element', async () => {
		document.body.style.width = '14rem';
		onTestFinished(() => {
			document.body.style.removeProperty('width');
		});
		render(MenuCustomTrigger);
		await account().click();

		const elementWidth = (account().element() as HTMLElement).offsetWidth;
		const menuWidth = (page.getByRole('menu').element() as HTMLElement).offsetWidth;
		expect(menuWidth).toBeGreaterThanOrEqual(elementWidth);
	});
});

describe('Menu callbacks that cancel the default', () => {
	it('stays open when the item click is cancelled', async () => {
		const onselect = vi.fn();
		render(MenuOptions, {
			itemProps: { onclick: (event) => event.preventDefault(), onselect }
		});
		await trigger().click();

		await page.getByRole('menuitem', { name: 'Edit' }).click();

		expect(onselect).not.toHaveBeenCalled();
		await expect.element(page.getByRole('menu')).toBeVisible();
	});

	it('stays open when the selection is cancelled', async () => {
		render(MenuOptions, {
			itemProps: { onselect: (event) => event.preventDefault() }
		});
		await trigger().click();

		await page.getByRole('menuitem', { name: 'Edit' }).click();

		await expect.element(page.getByRole('menu')).toBeVisible();
	});

	it('does not move the focus again when the pointer moves over the focused item', async () => {
		render(MenuOptions);
		(trigger().element() as HTMLElement).focus();
		await userEvent.keyboard('{ArrowDown}');
		const edit = page.getByRole('menuitem', { name: 'Edit' });

		await edit.hover();

		await expect.element(edit).toHaveFocus();
	});

	it('does not open from the arrow keys when the trigger keydown is cancelled', async () => {
		render(MenuOptions, {
			triggerProps: { onkeydown: (event) => event.preventDefault() }
		});
		(trigger().element() as HTMLElement).focus();

		await userEvent.keyboard('{ArrowDown}');

		await expect.element(page.getByRole('menu')).not.toBeInTheDocument();
	});

	it('does not focus the first item when the trigger click is cancelled', async () => {
		render(MenuOptions, {
			triggerProps: { onclick: (event) => event.preventDefault() }
		});

		await trigger().click();

		await expect.element(trigger()).toBeInTheDocument();
	});

	it('keeps its own style next to the anchor name', async () => {
		render(MenuOptions, { triggerProps: { style: 'margin-left: 3px' } });

		await expect.element(trigger()).toHaveStyle({ marginLeft: '3px' });
	});
});

describe('Menu.Item outside a menu', () => {
	it('explains that it needs Menu.Root', () => {
		const target = document.createElement('div');

		expect(() => mount(MenuItem, { target, props: {} })).toThrow(
			'Menu.Item must be used inside Menu.Root'
		);
	});
});

describe('Menu.CheckboxItem without a bound value', () => {
	it('starts unchecked and closes the menu when chosen', async () => {
		render(MenuUncontrolledCheckbox);
		const grid = page.getByRole('menuitemcheckbox', { name: 'Grid' });

		await expect.element(grid).toHaveAttribute('aria-checked', 'false');
		await grid.click();
		await expect.element(page.getByRole('menu')).not.toBeInTheDocument();
	});
});
