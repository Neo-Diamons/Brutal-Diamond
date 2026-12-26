import { page } from 'vitest/browser';
import { describe, expect, it, vi } from 'vitest';
import { cleanup, render } from 'vitest-browser-svelte';
import '#lib/styles/index.css';
import Button from '#lib/primitives/button/Button.svelte';
import { label } from './helpers';

describe('Button', () => {
	it('renders a button that calls onclick', async () => {
		const onclick = vi.fn();
		render(Button, { children: label('Save'), onclick });

		await page.getByRole('button', { name: 'Save' }).click();

		expect(onclick).toHaveBeenCalledOnce();
	});

	it('defaults to type="button" so it never submits forms by accident', async () => {
		render(Button, { children: label('Save') });
		await expect.element(page.getByRole('button')).toHaveAttribute('type', 'button');
	});

	it('applies the variant as a class', async () => {
		render(Button, { children: label('Delete'), variant: 'destructive' });
		await expect.element(page.getByRole('button')).toHaveClass('destructive');
	});

	it('grows from small to large with size', async () => {
		const heights: number[] = [];
		for (const size of ['sm', 'md', 'lg'] as const) {
			render(Button, { children: label(size), size });
			const button = page.getByRole('button', { name: size }).element();
			heights.push(button.getBoundingClientRect().height);
			cleanup();
		}

		expect(heights[0]).toBeLessThan(heights[1]);
		expect(heights[1]).toBeLessThan(heights[2]);
	});

	it('defaults to the medium size', async () => {
		render(Button, { children: label('Default') });
		const defaultHeight = page.getByRole('button').element().getBoundingClientRect().height;
		cleanup();
		render(Button, { children: label('Default'), size: 'md' });

		expect(page.getByRole('button').element().getBoundingClientRect().height).toBe(defaultHeight);
	});

	it('scales an icon button with size and keeps it square', async () => {
		const sides: number[] = [];
		for (const size of ['sm', 'md', 'lg'] as const) {
			render(Button, { children: label('i'), size, icon: true, 'aria-label': size });
			const box = page.getByRole('button', { name: size }).element().getBoundingClientRect();
			expect(Math.abs(box.width - box.height)).toBeLessThan(1);
			sides.push(box.width);
			cleanup();
		}

		expect(sides[0]).toBeLessThan(sides[2]);
	});

	it('fills its container with block and stays content-sized without it', async () => {
		render(Button, { children: label('Wide'), block: true });
		const button = page.getByRole('button', { name: 'Wide' }).element();
		const parent = button.parentElement as HTMLElement;
		expect(button.getBoundingClientRect().width).toBe(parent.getBoundingClientRect().width);
		cleanup();

		render(Button, { children: label('Narrow') });
		const narrow = page.getByRole('button', { name: 'Narrow' }).element();
		const container = narrow.parentElement as HTMLElement;
		expect(narrow.getBoundingClientRect().width).toBeLessThan(
			container.getBoundingClientRect().width
		);
	});

	it('fills its container as a link with block, and combines with size', async () => {
		render(Button, { children: label('Docs'), href: '/docs', block: true, size: 'lg' });
		const link = page.getByRole('link', { name: 'Docs' }).element();

		expect(link.getBoundingClientRect().width).toBe(
			(link.parentElement as HTMLElement).getBoundingClientRect().width
		);
	});

	it('keeps a disabled block button full width and inert', async () => {
		const onclick = vi.fn();
		render(Button, { children: label('Off'), block: true, disabled: true, onclick });
		const button = page.getByRole('button', { name: 'Off' });

		await expect.element(button).toBeDisabled();
		expect(button.element().getBoundingClientRect().width).toBe(
			(button.element().parentElement as HTMLElement).getBoundingClientRect().width
		);
		expect(onclick).not.toHaveBeenCalled();
	});

	it('renders a link when href is given', async () => {
		render(Button, { children: label('Home'), href: '/home' });
		await expect.element(page.getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/home');
	});

	it('does not fire when disabled', async () => {
		const onclick = vi.fn();
		render(Button, { children: label('Save'), onclick, disabled: true });

		await expect.element(page.getByRole('button')).toBeDisabled();
		expect(onclick).not.toHaveBeenCalled();
	});

	it('marks a disabled link and takes it out of the tab order', async () => {
		render(Button, { children: label('Home'), href: '/home', disabled: true });

		const link = page.getByRole('link', { name: 'Home' });
		await expect.element(link).toHaveAttribute('aria-disabled', 'true');
		await expect.element(link).toHaveAttribute('tabindex', '-1');
	});

	it('does not fire onclick or navigate when a link is disabled', async () => {
		const onclick = vi.fn();
		render(Button, { children: label('Home'), href: '#nowhere', disabled: true, onclick });

		await page.getByRole('link', { name: 'Home' }).click({ force: true });

		expect(onclick).not.toHaveBeenCalled();
		expect(location.hash).not.toBe('#nowhere');
	});

	it('still fires onclick on an enabled link', async () => {
		const onclick = vi.fn((event: MouseEvent) => event.preventDefault());
		render(Button, { children: label('Home'), href: '#ok', onclick });

		await page.getByRole('link', { name: 'Home' }).click();

		expect(onclick).toHaveBeenCalledOnce();
	});
});

describe.each(['ghost', 'link'] as const)('the %s variant', (variant) => {
	const transparent = 'rgba(0, 0, 0, 0)';
	const styleOfButton = () => getComputedStyle(page.getByRole('button').element());

	it('draws no surface, border or shadow at rest', () => {
		render(Button, { children: label('Skip'), variant });

		expect(styleOfButton().backgroundColor).toBe(transparent);
		expect(styleOfButton().borderTopColor).toBe(transparent);
		expect(styleOfButton().boxShadow).toBe('none');
	});

	it('stays flat and still under the pointer', async () => {
		render(Button, { children: label('Skip'), variant });
		await page.getByRole('button').hover();

		expect(styleOfButton().transform).toBe('none');
		expect(styleOfButton().boxShadow).toBe('none');
	});

	it('stays without a surface when disabled', () => {
		render(Button, { children: label('Skip'), variant, disabled: true });

		expect(styleOfButton().backgroundColor).toBe(transparent);
		expect(styleOfButton().borderTopColor).toBe(transparent);
	});
});

describe('ghost and link feedback', () => {
	it('fills a ghost button from its hover token', async () => {
		render(Button, {
			children: label('Skip'),
			variant: 'ghost',
			style: '--button-ghost-hover-bg: rgb(1, 2, 3)'
		});
		await page.getByRole('button').hover();

		await expect
			.poll(() => getComputedStyle(page.getByRole('button').element()).backgroundColor)
			.toBe('rgb(1, 2, 3)');
	});

	it('underlines a link button under the pointer only', async () => {
		render(Button, { children: label('Help'), variant: 'link' });
		const line = () => getComputedStyle(page.getByRole('button').element()).textDecorationLine;

		expect(line()).toBe('none');
		await page.getByRole('button').hover();
		expect(line()).toBe('underline');
	});
});
