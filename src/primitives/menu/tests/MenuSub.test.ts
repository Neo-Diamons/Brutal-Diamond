import { page, userEvent } from 'vitest/browser';
import { describe, expect, it, onTestFinished, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { mount } from 'svelte';
import '#lib/styles/index.css';
import MenuNested from './harness/MenuNested.test.svelte';
import MenuSubBare from './harness/MenuSubBare.test.svelte';
import { trigger, item, openMenu } from './helpers';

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
