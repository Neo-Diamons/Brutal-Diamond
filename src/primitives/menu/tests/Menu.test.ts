import { page, userEvent } from 'vitest/browser';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import '#lib/styles/index.css';
import MenuHarness from './harness/Menu.test.svelte';
import { trigger } from './helpers';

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

	it('lists its items and groups', async () => {
		render(MenuHarness, { open: true });

		await expect.element(page.getByRole('menuitem', { name: 'Edit' })).toBeVisible();
		await expect.element(page.getByRole('group', { name: 'Danger' })).toBeVisible();
		await expect.element(page.getByRole('menuitem', { name: 'Delete' })).toBeVisible();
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
