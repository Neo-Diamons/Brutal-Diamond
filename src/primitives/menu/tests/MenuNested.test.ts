import { page, userEvent } from 'vitest/browser';
import { describe, expect, it, onTestFinished, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { mount } from 'svelte';

import '#lib/styles/index.css';
import MenuNested from './harness/MenuNested.test.svelte';
import MenuSubOptions from './harness/MenuSubOptions.test.svelte';
import MenuSubBare from './harness/MenuSubBare.test.svelte';
import MenuRadioItem from '#lib/primitives/menu/MenuRadioItem.svelte';

const trigger = () => page.getByRole('button', { name: 'Actions' });
const item = (name: string) => page.getByRole('menuitem', { name });

async function openMenu(): Promise<void> {
	(trigger().element() as HTMLElement).focus();
	await userEvent.keyboard('{ArrowDown}');
}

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

describe('Menu sub-menus', () => {
	it('announces what the sub-trigger opens', async () => {
		render(MenuNested);
		await trigger().click();

		await expect.element(item('Export')).toHaveAttribute('aria-haspopup', 'menu');
		await expect.element(item('Export')).toHaveAttribute('aria-expanded', 'false');
	});

	it('opens on hover without moving focus', async () => {
		render(MenuNested);
		await trigger().click();
		await item('Export').hover();

		await expect.element(page.getByRole('menu', { name: 'Export' })).toBeVisible();
		await expect.element(item('Export')).toHaveAttribute('aria-expanded', 'true');
		await expect.element(item('Export')).toHaveFocus();
	});

	it('opens on ArrowRight with the first item focused and closes on ArrowLeft', async () => {
		render(MenuNested);
		await openMenu();
		await userEvent.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}{ArrowDown}');
		await expect.element(item('Export')).toHaveFocus();

		await userEvent.keyboard('{ArrowRight}');
		await expect.element(item('PDF')).toHaveFocus();

		await userEvent.keyboard('{ArrowDown}');
		await expect.element(item('Image')).toHaveFocus();

		await userEvent.keyboard('{ArrowLeft}');
		await expect.element(item('Export')).toHaveFocus();
		await expect.element(page.getByRole('menu', { name: 'Export' })).not.toBeInTheDocument();
		await expect.element(page.getByRole('menu', { name: 'Actions' })).toBeVisible();
	});

	it('opens on Enter and closes on Escape, keeping the parent menu', async () => {
		render(MenuNested);
		await openMenu();
		await userEvent.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}{ArrowDown}{Enter}');
		await expect.element(item('PDF')).toHaveFocus();

		await userEvent.keyboard('{Escape}');

		await expect.element(page.getByRole('menu', { name: 'Export' })).not.toBeInTheDocument();
		await expect.element(item('Export')).toHaveFocus();
		await expect.element(page.getByRole('menu', { name: 'Actions' })).toBeVisible();
	});

	it('only moves among the items of the panel that has focus', async () => {
		render(MenuNested);
		await openMenu();
		await userEvent.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}{ArrowDown}{ArrowRight}');
		await userEvent.keyboard('{ArrowDown}{ArrowDown}');

		await expect.element(item('PDF')).toHaveFocus();
	});

	it('closes every menu when an item of a nested sub-menu is chosen', async () => {
		const onselect = vi.fn();
		render(MenuNested, { onselect });
		await trigger().click();
		await item('Export').hover();
		await item('Image').hover();
		await item('PNG').click();

		expect(onselect).toHaveBeenCalledWith('PNG');
		await expect.element(page.getByRole('menu')).not.toBeInTheDocument();
		await expect.element(trigger()).toHaveFocus();
	});

	it('closes when the pointer moves to another item of the parent menu', async () => {
		render(MenuNested);
		await trigger().click();
		await item('Export').hover();
		await expect.element(page.getByRole('menu', { name: 'Export' })).toBeVisible();

		await item('Last').hover();

		await expect.element(page.getByRole('menu', { name: 'Export' })).not.toBeInTheDocument();
	});

	it('opens beside its trigger', async () => {
		render(MenuNested);
		await trigger().click();
		await item('Export').hover();

		const triggerBox = (item('Export').element() as HTMLElement).getBoundingClientRect();
		const sub = page.getByRole('menu', { name: 'Export' }).element() as HTMLElement;

		expect(sub.offsetLeft).toBeGreaterThanOrEqual(triggerBox.right);
		expect(Math.abs(sub.offsetTop - triggerBox.top)).toBeLessThan(2);
	});

	it('opens on the left in a right-to-left menu', async () => {
		document.documentElement.dir = 'rtl';
		onTestFinished(() => {
			document.documentElement.removeAttribute('dir');
		});
		render(MenuNested);
		await trigger().click();
		await item('Export').hover();

		const triggerBox = (item('Export').element() as HTMLElement).getBoundingClientRect();
		const sub = page.getByRole('menu', { name: 'Export' }).element() as HTMLElement;

		expect(sub.getBoundingClientRect().right).toBeLessThanOrEqual(triggerBox.left);
	});

	it('opens with ArrowLeft and closes with ArrowRight in a right-to-left menu', async () => {
		document.documentElement.dir = 'rtl';
		onTestFinished(() => {
			document.documentElement.removeAttribute('dir');
		});
		render(MenuNested);
		await openMenu();
		await userEvent.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}{ArrowDown}');

		await userEvent.keyboard('{ArrowLeft}');
		await expect.element(item('PDF')).toHaveFocus();

		await userEvent.keyboard('{ArrowRight}');
		await expect.element(item('Export')).toHaveFocus();
	});

	it('flips to the left when there is no room on the right', async () => {
		document.body.style.marginInlineStart = `${innerWidth - 210}px`;
		onTestFinished(() => {
			document.body.style.removeProperty('margin-inline-start');
		});
		render(MenuNested);
		await trigger().click();
		(item('Export').element() as HTMLElement).focus();
		await userEvent.keyboard('{ArrowRight}');
		await expect.element(item('PDF')).toBeVisible();

		const triggerBox = (item('Export').element() as HTMLElement).getBoundingClientRect();
		const sub = page.getByRole('menu', { name: 'Export' }).element() as HTMLElement;

		expect(sub.getBoundingClientRect().right).toBeLessThanOrEqual(triggerBox.left + 1);
	});
});

describe('Menu.SubTrigger options', () => {
	const sub = () => page.getByRole('menu', { name: 'Export' });

	async function focusExport(props: Record<string, unknown> = {}): Promise<void> {
		render(MenuSubOptions, { triggerProps: props });
		await openMenu();
		await userEvent.keyboard('{ArrowDown}');
		await expect.element(item('Export')).toHaveFocus();
	}

	it('ignores a key that does not open it, and one a handler prevented', async () => {
		await focusExport({
			onkeydown: (event: KeyboardEvent) => event.key === 'x' && event.preventDefault()
		});
		await userEvent.keyboard('x');
		await userEvent.keyboard('y');

		await expect.element(item('Export')).toHaveAttribute('aria-expanded', 'false');
	});

	it('stays closed when disabled', async () => {
		render(MenuSubOptions, { triggerProps: { disabled: true } });
		await trigger().click();
		await item('Export').hover({ force: true });
		(item('Export').element() as HTMLElement).focus();
		await userEvent.keyboard('{ArrowRight}');

		await expect.element(sub()).not.toBeInTheDocument();
	});

	it('keeps its own style next to the anchor name', async () => {
		render(MenuSubOptions, { triggerProps: { style: 'margin-left: 3px' } });
		await trigger().click();

		await expect.element(item('Export')).toHaveStyle({ marginLeft: '3px' });
	});

	it('calls the handlers it is given', async () => {
		const onpointerenter = vi.fn();
		const onblur = vi.fn();
		const onkeydown = vi.fn();
		const onselect = vi.fn();
		render(MenuSubOptions, { triggerProps: { onpointerenter, onblur, onkeydown, onselect } });
		await trigger().click();
		await item('Export').hover();
		await item('Export').click();
		(item('Export').element() as HTMLElement).focus();
		await userEvent.keyboard('a');
		(item('Export').element() as HTMLElement).blur();

		expect(onpointerenter).toHaveBeenCalled();
		expect(onselect).toHaveBeenCalled();
		expect(onkeydown).toHaveBeenCalled();
		expect(onblur).toHaveBeenCalled();
	});

	it('opens with the pointer, then focuses the first item on a keyboard click', async () => {
		await focusExport();
		await item('Export').hover();
		await expect.element(sub()).toBeVisible();

		await userEvent.keyboard('{ArrowRight}');
		await expect.element(item('PDF')).toHaveFocus();
	});

	it('focuses the first item when selected with Enter while already open', async () => {
		await focusExport();
		await item('Export').hover();
		await expect.element(sub()).toBeVisible();

		await userEvent.keyboard('{Enter}');
		await expect.element(item('PDF')).toHaveFocus();
	});

	it('stays open while the pointer moves inside the sub-menu and its trigger', async () => {
		render(MenuSubOptions);
		await trigger().click();
		await item('Export').hover();
		await item('Export').hover();
		await item('PDF').hover();

		await expect.element(sub()).toBeVisible();
	});
});

describe('Menu.SubTrigger pointer and keyboard', () => {
	const sub = () => page.getByRole('menu', { name: 'Export' });

	it('opens with the keyboard on Enter when closed', async () => {
		render(MenuSubOptions);
		await openMenu();
		await userEvent.keyboard('{ArrowDown}{Enter}');

		await expect.element(sub()).toBeVisible();
		await expect.element(item('PDF')).toHaveFocus();
	});

	it('stays open when the pointer leaves for something outside the menu', async () => {
		render(MenuSubOptions);
		await trigger().click();
		await item('Export').hover();
		await expect.element(sub()).toBeVisible();

		await page.getByRole('button', { name: 'Outside' }).hover();

		await expect.element(item('Export')).toHaveAttribute('aria-expanded', 'true');
	});
});

describe('Menu.SubTrigger outside a sub-menu', () => {
	it('explains that it needs Menu.Sub', () => {
		const target = document.createElement('div');

		expect(() => mount(MenuSubBare, { target, props: { bare: 'root' } })).toThrow(
			'Menu.SubTrigger must be used inside Menu.Sub'
		);
	});

	it('opens without tracking the pointer when it is not inside a menu panel', async () => {
		render(MenuSubBare);
		(document.getElementById(item('Export').element().id) as HTMLElement).dispatchEvent(
			new PointerEvent('pointerenter')
		);

		await expect.element(item('Export')).toHaveAttribute('aria-expanded', 'true');
	});
});

describe('Menu.SubTrigger pointer tracking', () => {
	it('closes when the pointer moves over a part of the parent menu that takes no focus', async () => {
		render(MenuNested);
		await trigger().click();
		await item('Export').hover();
		await expect.element(page.getByRole('menu', { name: 'Export' })).toBeVisible();

		await page.getByText('Signed in').hover();

		await expect.element(item('Export')).toHaveAttribute('aria-expanded', 'false');
	});

	it('opens from a pointer click on a closed sub-trigger', async () => {
		render(MenuNested);
		await trigger().click();
		item('Export')
			.element()
			.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 }));

		await expect.element(item('Export')).toHaveAttribute('aria-expanded', 'true');
	});

	const sub = () => page.getByRole('menu', { name: 'Export' });
	const moveOver = (target: Element, x: number, y: number) =>
		target.dispatchEvent(
			new PointerEvent('pointermove', { bubbles: true, clientX: x, clientY: y })
		);

	it('stays open while the pointer crosses the parent menu toward the sub-menu', async () => {
		render(MenuNested);
		await trigger().click();
		await item('Export').hover();
		await expect.element(sub()).toBeVisible();

		const panel = (sub().element() as HTMLElement).getBoundingClientRect();
		moveOver(item('Last').element(), panel.left + 2, panel.top + 2);

		await expect.element(sub()).toBeVisible();
		await expect.element(item('Export')).toHaveAttribute('aria-expanded', 'true');
	});

	it('stays open when the pointer moves over something outside both menus', async () => {
		render(MenuNested);
		await trigger().click();
		await item('Export').hover();
		await expect.element(sub()).toBeVisible();

		moveOver(document.body, 1, 1);

		await expect.element(item('Export')).toHaveAttribute('aria-expanded', 'true');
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
