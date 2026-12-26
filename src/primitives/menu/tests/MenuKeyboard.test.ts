import { page, userEvent } from 'vitest/browser';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import '#lib/styles/index.css';
import MenuHarness from './harness/Menu.test.svelte';
import MenuOptions from './harness/MenuOptions.test.svelte';
import { trigger } from './helpers';

describe('Menu', () => {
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
