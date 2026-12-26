import { page, userEvent } from 'vitest/browser';
import { describe, expect, it, vi } from 'vitest';
import { cleanup, render } from 'vitest-browser-svelte';
import { createRawSnippet } from 'svelte';

import { hasFocusShadow, hidesDefaultRing, pinFocusTokens, tabTo } from '#lib/testing/focus';
import '#lib/styles/index.css';
import Button from '#lib/primitives/button/Button.svelte';

const label = (text: string) => createRawSnippet(() => ({ render: () => `<span>${text}</span>` }));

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

describe('Button theming', () => {
	it('lets unlayered CSS override component styles without !important', async () => {
		const override = document.createElement('style');
		override.textContent = '.override-me { background-color: rgb(1, 2, 3); }';
		document.head.append(override);

		try {
			render(Button, { children: label('Save'), class: 'override-me' });

			const button = page.getByRole('button').element();
			expect(getComputedStyle(button).backgroundColor).toBe('rgb(1, 2, 3)');
		} finally {
			override.remove();
		}
	});

	it('reads its shadow from the --shadow-flat token', async () => {
		render(Button, { children: label('Save'), style: '--shadow-flat: 7px 7px 0px rgb(255, 0, 0)' });

		const button = page.getByRole('button').element();
		expect(getComputedStyle(button).boxShadow).toBe('rgb(255, 0, 0) 7px 7px 0px 0px');
	});

	it('reads its resting shadow, minimum height and wrapping from tokens', async () => {
		render(Button, {
			children: label('Go'),
			style:
				'--button-shadow: 3px 3px 0 rgb(4, 5, 6); --button-min-height: 90px; --button-white-space: nowrap'
		});

		const style = getComputedStyle(page.getByRole('button').element());
		expect(style.boxShadow).toBe('rgb(4, 5, 6) 3px 3px 0px 0px');
		expect(style.minHeight).toBe('90px');
		expect(style.whiteSpace).toBe('nowrap');
	});

	it('fades its colours over --button-duration-color', async () => {
		render(Button, {
			children: label('Go'),
			style: '--duration-press: 1s; --button-duration-color: 2s'
		});

		const style = getComputedStyle(page.getByRole('button').element());
		expect(style.transitionProperty).toContain('background-color');
		expect(style.transitionDuration).toContain('2s');
	});

	it('applies --button-hover-filter on hover', async () => {
		render(Button, { children: label('Go'), style: '--button-hover-filter: brightness(2)' });
		const button = page.getByRole('button');
		await button.hover();

		await vi.waitFor(() => expect(getComputedStyle(button.element()).filter).toBe('brightness(2)'));
	});

	it('paints the outline variant from its own tokens', async () => {
		render(Button, {
			children: label('Go'),
			variant: 'outline',
			style:
				'--button-outline-bg: rgb(1, 2, 3); --button-outline-fg: rgb(4, 5, 6); --button-outline-border-color: rgb(7, 8, 9)'
		});

		const style = getComputedStyle(page.getByRole('button').element());
		expect(style.backgroundColor).toBe('rgb(1, 2, 3)');
		expect(style.color).toBe('rgb(4, 5, 6)');
		expect(style.borderTopColor).toBe('rgb(7, 8, 9)');
	});

	it('paints the outline variant on hover from its hover tokens', async () => {
		render(Button, {
			children: label('Go'),
			variant: 'outline',
			style: '--button-outline-hover-bg: rgb(1, 2, 3); --button-outline-hover-fg: rgb(4, 5, 6)'
		});
		const button = page.getByRole('button');
		await button.hover();

		await vi.waitFor(() => {
			const style = getComputedStyle(button.element());
			expect(style.backgroundColor).toBe('rgb(1, 2, 3)');
			expect(style.color).toBe('rgb(4, 5, 6)');
		});
	});

	it('paints the secondary variant on hover from its hover tokens', async () => {
		render(Button, {
			children: label('Go'),
			variant: 'secondary',
			style:
				'--button-secondary-hover-fg: rgb(4, 5, 6); --button-secondary-hover-border-color: rgb(7, 8, 9)'
		});
		const button = page.getByRole('button');
		await button.hover();

		await vi.waitFor(() => {
			const style = getComputedStyle(button.element());
			expect(style.color).toBe('rgb(4, 5, 6)');
			expect(style.borderTopColor).toBe('rgb(7, 8, 9)');
		});
	});

	it('renders an icon-only button as a square named by its aria-label', async () => {
		const icon = createRawSnippet(() => ({
			render: () => '<svg viewBox="0 0 32 32" width="32" height="32" aria-hidden="true"></svg>'
		}));
		render(Button, { icon: true, children: icon, 'aria-label': 'Menu' });

		const button = page.getByRole('button', { name: 'Menu' }).element();
		const { width, height } = button.getBoundingClientRect();
		expect(width).toBe(height);
	});

	it.each(['sm', 'md', 'lg'] as const)(
		'makes a %s icon button as tall as the text button',
		async (size) => {
			const icon = createRawSnippet(() => ({
				render: () => '<svg viewBox="0 0 24 24" aria-hidden="true"></svg>'
			}));
			await render(Button, { size, children: label('Menu') });
			await render(Button, { size, icon: true, children: icon, 'aria-label': 'Open' });

			const text = page.getByRole('button', { name: 'Menu' }).element().getBoundingClientRect();
			const square = page.getByRole('button', { name: 'Open' }).element().getBoundingClientRect();
			expect(square.height).toBeCloseTo(text.height, 0);
			expect(square.width).toBeCloseTo(square.height, 0);
		}
	);

	it.each([
		['primary', '--button-primary-bg'],
		['secondary', '--button-secondary-bg'],
		['outline', '--bg-main']
	])('paints the %s variant from %s', async (variant, token) => {
		render(Button, {
			children: label('Go'),
			variant: variant as 'primary' | 'secondary' | 'outline',
			style:
				'--button-primary-bg: rgb(1, 1, 1); --button-secondary-bg: rgb(2, 2, 2); --bg-main: rgb(3, 3, 3)'
		});

		const expected = {
			'--button-primary-bg': 'rgb(1, 1, 1)',
			'--button-secondary-bg': 'rgb(2, 2, 2)',
			'--bg-main': 'rgb(3, 3, 3)'
		}[token];
		expect(getComputedStyle(page.getByRole('button').element()).backgroundColor).toBe(expected);
	});

	it('keeps the variant colour on an icon button', async () => {
		render(Button, {
			icon: true,
			variant: 'secondary',
			children: label('+'),
			style: '--button-secondary-bg: rgb(2, 2, 2)'
		});

		const button = page.getByRole('button').element();
		expect(button).toHaveClass('icon');
		expect(getComputedStyle(button).backgroundColor).toBe('rgb(2, 2, 2)');
	});

	it('greys its border and takes the shadow away when disabled', async () => {
		render(Button, {
			children: label('Save'),
			disabled: true,
			style:
				'--color-border-disabled: rgb(1, 2, 3); --shadow-flat: 4px 4px 0 rgb(9, 9, 9); --shadow-none: 0 0 0 rgb(7, 7, 7)'
		});

		const style = getComputedStyle(page.getByRole('button').element());
		expect(style.borderTopColor).toBe('rgb(1, 2, 3)');
		expect(style.boxShadow).toBe('rgb(7, 7, 7) 0px 0px 0px 0px');
		expect(style.cursor).toBe('not-allowed');
	});

	describe('stays pressed', () => {
		const pressed = 'matrix(1, 0, 0, 1, 4, 4)';
		const transform = (name: string) =>
			getComputedStyle(page.getByRole(name === 'Page' ? 'link' : 'button', { name }).element())
				.transform;

		it('while aria-pressed is true, even when hovered', async () => {
			render(Button, {
				children: label('Toggle'),
				'aria-pressed': true,
				style: '--offset-press: 4px'
			});

			expect(transform('Toggle')).toBe(pressed);
			await page.getByRole('button', { name: 'Toggle' }).hover();
			expect(transform('Toggle')).toBe(pressed);
		});

		it('while it marks the current page', async () => {
			render(Button, {
				children: label('Page'),
				href: '#',
				'aria-current': 'page',
				style: '--offset-press: 4px'
			});

			expect(transform('Page')).toBe(pressed);
		});

		it('not otherwise', async () => {
			render(Button, { children: label('Plain') });

			expect(transform('Plain')).toBe('none');
		});
	});
	describe('keyboard focus', () => {
		const shadow = (name: string) =>
			getComputedStyle(page.getByRole('button', { name }).element()).boxShadow;

		it('shows a focus shadow different from the resting one', async () => {
			render(Button, {
				children: label('Save'),
				style: '--shadow-flat: 4px 4px 0 rgb(9, 9, 9); --shadow-focus: 0 0 0 2px rgb(1, 2, 3)'
			});
			const resting = shadow('Save');

			await userEvent.tab();

			await expect.element(page.getByRole('button', { name: 'Save' })).toHaveFocus();
			await vi.waitFor(() => expect(shadow('Save')).not.toBe(resting));
		});

		it('uses the destructive focus shadow on a destructive button', async () => {
			const unpin = pinFocusTokens();
			try {
				render(Button, { children: label('Delete'), variant: 'destructive' });
				const button = page.getByRole('button', { name: 'Delete' }).element();

				await tabTo(button);

				await vi.waitFor(() => expect(hasFocusShadow(button, true)).toBe(true));
				expect(hidesDefaultRing(button)).toBe(true);
			} finally {
				unpin();
			}
		});

		it('keeps a selected button pressed while it has focus', async () => {
			const unpin = pinFocusTokens();
			try {
				render(Button, { children: label('Page'), 'aria-current': 'page' });
				const button = page.getByRole('button', { name: 'Page' }).element();
				const pressed = getComputedStyle(button).transform;

				await tabTo(button);

				await vi.waitFor(() => expect(hasFocusShadow(button)).toBe(true));
				expect(getComputedStyle(button).transform).toBe(pressed);
			} finally {
				unpin();
			}
		});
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
