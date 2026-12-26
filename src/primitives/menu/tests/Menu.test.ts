import { page, userEvent } from 'vitest/browser';
import { describe, expect, it, onTestFinished, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { mount } from 'svelte';

import '#lib/styles/index.css';
import MenuCustomTrigger from './harness/MenuCustomTrigger.test.svelte';
import MenuHarness from './harness/Menu.test.svelte';
import MenuOptions from './harness/MenuOptions.test.svelte';
import MenuItem from '#lib/primitives/menu/MenuItem.svelte';
import MenuUncontrolledCheckbox from './harness/MenuUncontrolledCheckbox.test.svelte';

const trigger = () => page.getByRole('button', { name: 'Actions' });

describe('Menu', () => {
	it('is closed until the trigger is used', async () => {
		render(MenuHarness);
		await expect.element(page.getByRole('menu')).not.toBeInTheDocument();
		await expect.element(trigger()).toHaveAttribute('aria-haspopup', 'menu');
		await expect.element(trigger()).toHaveAttribute('aria-expanded', 'false');

		await trigger().click();

		await expect.element(page.getByRole('menu', { name: 'Actions' })).toBeVisible();
		await expect.element(trigger()).toHaveAttribute('aria-expanded', 'true');
	});

	it('is at least as wide as its trigger', async () => {
		document.body.style.width = '14rem';
		onTestFinished(() => {
			document.body.style.removeProperty('width');
		});
		render(MenuHarness, { open: true, wide: true });

		const triggerWidth = (trigger().element() as HTMLElement).offsetWidth;
		const menuWidth = (page.getByRole('menu').element() as HTMLElement).offsetWidth;

		const minWidth = parseFloat(getComputedStyle(document.documentElement).fontSize) * 12;
		expect(triggerWidth).toBeGreaterThan(minWidth);
		expect(menuWidth).toBeGreaterThanOrEqual(triggerWidth);
	});

	it('grows from the trigger corner it opens from', async () => {
		render(MenuHarness, { open: true });

		const menu = page.getByRole('menu').element() as HTMLElement;

		await expect.poll(() => menu.style.transformOrigin.split(' ').map(parseFloat)).toEqual([0, 0]);
	});

	it('grows from the bottom edge when it flips above the trigger', async () => {
		document.body.style.paddingBlockStart = '85vh';
		onTestFinished(() => {
			document.body.style.removeProperty('padding-block-start');
		});
		render(MenuHarness, { open: true });

		const menu = page.getByRole('menu').element() as HTMLElement;

		await expect
			.poll(() => parseFloat(menu.style.transformOrigin.split(' ')[1]))
			.toBeCloseTo(menu.offsetHeight, 0);
	});

	it('aligns its end edge with a narrower trigger when placed at the end', async () => {
		document.body.style.width = '8rem';
		document.body.style.marginLeft = '14rem';
		onTestFinished(() => {
			document.body.style.removeProperty('width');
			document.body.style.removeProperty('margin-left');
		});
		render(MenuHarness, { open: true, placement: 'bottom-end' });

		const triggerEdge = (trigger().element() as HTMLElement).getBoundingClientRect().right;
		const menu = page.getByRole('menu').element() as HTMLElement;
		const menuEdge = menu.offsetLeft + menu.offsetWidth;

		expect(Math.abs(menuEdge - triggerEdge)).toBeLessThan(1);
	});

	it('opens beside the trigger and grows upward when placed at the right end', async () => {
		document.body.style.width = '8rem';
		document.body.style.marginTop = '20rem';
		onTestFinished(() => {
			document.body.style.removeProperty('width');
			document.body.style.removeProperty('margin-top');
		});
		render(MenuHarness, { open: true, placement: 'right-end' });

		const triggerBox = (trigger().element() as HTMLElement).getBoundingClientRect();
		const menu = page.getByRole('menu').element() as HTMLElement;

		expect(menu.offsetLeft).toBeGreaterThanOrEqual(triggerBox.right);
		expect(Math.abs(menu.offsetTop + menu.offsetHeight - triggerBox.bottom)).toBeLessThan(1);
		expect(menu.offsetHeight).toBeGreaterThan(triggerBox.height);
	});

	it('flips a right-end menu to grow downward when there is no room above', async () => {
		document.body.style.width = '8rem';
		onTestFinished(() => {
			document.body.style.removeProperty('width');
		});
		render(MenuHarness, { open: true, placement: 'right-end' });

		const triggerBox = (trigger().element() as HTMLElement).getBoundingClientRect();
		const menu = page.getByRole('menu').element() as HTMLElement;

		expect(menu.offsetLeft).toBeGreaterThanOrEqual(triggerBox.right);
		expect(Math.abs(menu.offsetTop - triggerBox.top)).toBeLessThan(1);
	});

	it('flips a right-start menu to grow upward when there is no room below', async () => {
		document.body.style.width = '8rem';
		document.body.style.marginTop = `${innerHeight - 120}px`;
		onTestFinished(() => {
			document.body.style.removeProperty('width');
			document.body.style.removeProperty('margin-top');
		});
		render(MenuHarness, { open: true, placement: 'right-start' });

		const triggerBox = (trigger().element() as HTMLElement).getBoundingClientRect();
		const menu = page.getByRole('menu').element() as HTMLElement;

		expect(menu.offsetLeft).toBeGreaterThanOrEqual(triggerBox.right);
		expect(Math.abs(menu.offsetTop + menu.offsetHeight - triggerBox.bottom)).toBeLessThan(1);
	});

	it('lists its items and groups', async () => {
		render(MenuHarness, { open: true });

		await expect.element(page.getByRole('menuitem', { name: 'Edit' })).toBeVisible();
		await expect.element(page.getByRole('group', { name: 'Danger' })).toBeVisible();
		await expect.element(page.getByRole('menuitem', { name: 'Delete' })).toBeVisible();
	});

	it('opens on ArrowDown with the first item focused', async () => {
		render(MenuHarness);
		(trigger().element() as HTMLElement).focus();
		await userEvent.keyboard('{ArrowDown}');

		await expect.element(page.getByRole('menuitem', { name: 'Edit' })).toHaveFocus();
	});

	it('keeps a transparent outline on the focused item for forced-colours mode', async () => {
		render(MenuHarness);
		(trigger().element() as HTMLElement).focus();
		await userEvent.keyboard('{ArrowDown}');

		const style = getComputedStyle(page.getByRole('menuitem', { name: 'Edit' }).element());
		expect(style.outlineStyle).toBe('solid');
		expect(style.outlineColor).toBe('rgba(0, 0, 0, 0)');
	});

	it('opens on ArrowUp with the last item focused', async () => {
		render(MenuHarness);
		(trigger().element() as HTMLElement).focus();
		await userEvent.keyboard('{ArrowUp}');

		await expect.element(page.getByRole('menuitem', { name: 'Delete' })).toHaveFocus();
	});

	it('opens on Enter with the first item focused', async () => {
		render(MenuHarness);
		(trigger().element() as HTMLElement).focus();
		await userEvent.keyboard('{Enter}');

		await expect.element(page.getByRole('menuitem', { name: 'Edit' })).toHaveFocus();
	});

	it('moves with the arrows, skipping disabled items and wrapping', async () => {
		render(MenuHarness);
		(trigger().element() as HTMLElement).focus();
		await userEvent.keyboard('{ArrowDown}');
		await expect.element(page.getByRole('menuitem', { name: 'Edit' })).toHaveFocus();

		await userEvent.keyboard('{ArrowDown}');
		await expect.element(page.getByRole('menuitem', { name: 'Duplicate' })).toHaveFocus();

		await userEvent.keyboard('{ArrowDown}{ArrowDown}');
		await expect.element(page.getByRole('menuitem', { name: 'Edit' })).toHaveFocus();

		await userEvent.keyboard('{ArrowUp}');
		await expect.element(page.getByRole('menuitem', { name: 'Delete' })).toHaveFocus();
	});

	it('jumps with Home and End', async () => {
		render(MenuHarness);
		(trigger().element() as HTMLElement).focus();
		await userEvent.keyboard('{ArrowDown}');
		await expect.element(page.getByRole('menuitem', { name: 'Edit' })).toHaveFocus();

		await userEvent.keyboard('{End}');
		await expect.element(page.getByRole('menuitem', { name: 'Delete' })).toHaveFocus();

		await userEvent.keyboard('{Home}');
		await expect.element(page.getByRole('menuitem', { name: 'Edit' })).toHaveFocus();
	});

	it('focuses the item whose label starts with the typed letters', async () => {
		render(MenuHarness);
		(trigger().element() as HTMLElement).focus();
		await userEvent.keyboard('{ArrowDown}');
		await userEvent.keyboard('de');

		await expect.element(page.getByRole('menuitem', { name: 'Delete' })).toHaveFocus();
	});

	it('chooses the focused item with Enter, closes and refocuses the trigger', async () => {
		const onselect = vi.fn();
		render(MenuHarness, { onselect });
		(trigger().element() as HTMLElement).focus();
		await userEvent.keyboard('{ArrowDown}');
		await expect.element(page.getByRole('menuitem', { name: 'Edit' })).toHaveFocus();

		await userEvent.keyboard('{Enter}');

		expect(onselect).toHaveBeenCalledExactlyOnceWith('Edit');
		await expect.element(page.getByRole('menu')).not.toBeInTheDocument();
		await expect.element(trigger()).toHaveFocus();
	});

	it('chooses an item with a click', async () => {
		const onselect = vi.fn();
		render(MenuHarness, { onselect });
		await trigger().click();
		await page.getByRole('menuitem', { name: 'Duplicate' }).click();

		expect(onselect).toHaveBeenCalledExactlyOnceWith('Duplicate');
		await expect.element(page.getByRole('menu')).not.toBeInTheDocument();
	});

	it('does not choose a disabled item and stays open', async () => {
		const onselect = vi.fn();
		render(MenuHarness, { onselect });
		await trigger().click();
		const archive = page.getByRole('menuitem', { name: 'Archive' });
		await expect.element(archive).toHaveAttribute('aria-disabled', 'true');
		await archive.click({ force: true });

		expect(onselect).not.toHaveBeenCalled();
		await expect.element(page.getByRole('menu')).toBeVisible();
	});

	it('closes on Escape and refocuses the trigger', async () => {
		render(MenuHarness);
		await trigger().click();
		await userEvent.keyboard('{Escape}');

		await expect.element(page.getByRole('menu')).not.toBeInTheDocument();
		await expect.element(trigger()).toHaveFocus();
	});

	it('closes on a click outside', async () => {
		render(MenuHarness);
		await trigger().click();
		await page.getByRole('button', { name: 'Before' }).click();

		await expect.element(page.getByRole('menu')).not.toBeInTheDocument();
		await expect.element(trigger()).toHaveAttribute('aria-expanded', 'false');
	});

	it('closes on Tab and moves on to the next control', async () => {
		render(MenuHarness);
		(trigger().element() as HTMLElement).focus();
		await userEvent.keyboard('{ArrowDown}');
		await expect.element(page.getByRole('menuitem', { name: 'Edit' })).toHaveFocus();

		await userEvent.keyboard('{Tab}');

		await expect.element(page.getByRole('menu')).not.toBeInTheDocument();
		await expect.element(page.getByRole('button', { name: 'After' })).toHaveFocus();
	});

	it('opens without a click when open is set', async () => {
		render(MenuHarness, { open: true });

		await expect.element(page.getByRole('menu')).toBeVisible();
	});

	it('closes when open is set back to false', async () => {
		const view = await render(MenuHarness, { open: true });
		await expect.element(page.getByRole('menu')).toBeVisible();

		await view.rerender({ open: false });

		await expect.element(page.getByRole('menu')).not.toBeInTheDocument();
		await expect.element(trigger()).toHaveAttribute('aria-expanded', 'false');
	});

	it('does not open a disabled trigger', async () => {
		render(MenuHarness);
		const element = trigger().element() as HTMLButtonElement;
		element.disabled = true;
		element.focus();
		await userEvent.keyboard('{ArrowDown}');

		await expect.element(page.getByRole('menu')).not.toBeInTheDocument();
	});
});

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

describe('Menu opening animation', () => {
	it('grows only vertically below a trigger as wide as the menu', async () => {
		render(MenuHarness, { wide: true });
		await page.getByRole('button', { name: 'Actions' }).click();

		const menu = page.getByRole('menu').element() as HTMLElement;
		await expect.poll(() => menu.style.getPropertyValue('--bd-panel-scale-y')).not.toBe('1');
		expect(menu.style.getPropertyValue('--bd-panel-scale-x')).toBe('1');
	});

	it('grows on both axes when it is taller than a trigger it sits beside', async () => {
		document.body.style.width = '8rem';
		onTestFinished(() => {
			document.body.style.removeProperty('width');
		});
		render(MenuHarness, { placement: 'right-start' });
		await page.getByRole('button', { name: 'Actions' }).click();

		const menu = page.getByRole('menu').element() as HTMLElement;
		await expect.poll(() => menu.style.getPropertyValue('--bd-panel-scale-x')).not.toBe('1');
		expect(menu.style.getPropertyValue('--bd-panel-scale-y')).not.toBe('1');
	});
});

describe('Menu keyboard and focus details', () => {
	it('is named by its trigger when it has no label', async () => {
		render(MenuOptions, { contentProps: { label: undefined } });
		await trigger().click();

		const menu = page.getByRole('menu', { name: 'Actions' });
		await expect.element(menu).toBeVisible();
		await expect.element(menu).not.toHaveAttribute('aria-label');
	});

	it('focuses the first match when a letter is typed with no item focused', async () => {
		render(MenuOptions);
		await trigger().click();

		await userEvent.keyboard('d');

		await expect.element(page.getByRole('menuitem', { name: 'Duplicate' })).toHaveFocus();
	});

	it('keeps the focus when the typed letters match no item', async () => {
		render(MenuOptions);
		(trigger().element() as HTMLElement).focus();
		await userEvent.keyboard('{ArrowDown}');

		await userEvent.keyboard('z');

		await expect.element(page.getByRole('menuitem', { name: 'Edit' })).toHaveFocus();
	});

	it('chooses the focused item with Space instead of typing it', async () => {
		const onselect = vi.fn();
		render(MenuOptions, { itemProps: { onselect } });
		(trigger().element() as HTMLElement).focus();
		await userEvent.keyboard('{ArrowDown}');

		await userEvent.keyboard(' ');

		expect(onselect).toHaveBeenCalledOnce();
		await expect.element(page.getByRole('menu')).not.toBeInTheDocument();
	});

	it('leaves a key that the page already handled alone', async () => {
		const onkeydown = vi.fn((event: KeyboardEvent) => event.preventDefault());
		render(MenuOptions, { contentProps: { onkeydown } });
		(trigger().element() as HTMLElement).focus();
		await userEvent.keyboard('{ArrowDown}');

		await userEvent.keyboard('{ArrowDown}');

		expect(onkeydown).toHaveBeenCalled();
		await expect.element(page.getByRole('menuitem', { name: 'Edit' })).toHaveFocus();
	});

	it('gives the focus back to the trigger when it was lost while open', async () => {
		const screen = await render(MenuOptions, { open: true });
		await expect.element(page.getByRole('menu')).toBeVisible();
		(document.activeElement as HTMLElement).blur();

		await screen.rerender({ open: false });

		await expect.element(page.getByRole('menu')).not.toBeInTheDocument();
		await expect.element(trigger()).toHaveFocus();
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
