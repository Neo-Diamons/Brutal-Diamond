import { page } from 'vitest/browser';
import { describe, expect, it, onTestFinished } from 'vitest';
import { render } from 'vitest-browser-svelte';
import '#lib/styles/index.css';
import MenuHarness from './harness/Menu.test.svelte';
import { trigger } from './helpers';

describe('Menu', () => {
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
