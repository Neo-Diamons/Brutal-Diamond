import { page, userEvent } from 'vitest/browser';
import { describe, expect, it, onTestFinished, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';

import '#lib/styles/index.css';
import MenuNested from './MenuNestedHarness.test.svelte';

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
