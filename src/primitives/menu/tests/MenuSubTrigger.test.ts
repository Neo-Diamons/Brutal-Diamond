import { page, userEvent } from 'vitest/browser';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import '#lib/styles/index.css';
import MenuNested from './harness/MenuNested.test.svelte';
import MenuSubOptions from './harness/MenuSubOptions.test.svelte';
import { trigger, item, openMenu } from './helpers';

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
