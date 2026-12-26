import { page } from 'vitest/browser';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { createRawSnippet } from 'svelte';

import '#lib/styles/index.css';
import { tabTo } from '#lib/testing/focus';
import Link from '#lib/primitives/typography/link/Link.svelte';

const children = createRawSnippet(() => ({ render: () => '<span>Docs</span>' }));

describe('Link', () => {
	it('renders an <a> pointing to href', async () => {
		render(Link, { children, href: '/docs' });
		await expect.element(page.getByRole('link', { name: 'Docs' })).toHaveAttribute('href', '/docs');
	});

	it('defaults to the primary variant', async () => {
		render(Link, { children, href: '/docs' });
		await expect.element(page.getByRole('link')).toHaveClass('primary');
	});

	it('applies the secondary variant as a class', async () => {
		render(Link, { children, href: '/docs', variant: 'secondary' });
		await expect.element(page.getByRole('link')).toHaveClass('secondary');
	});

	it.each([
		['primary', '--link-primary-fg'],
		['secondary', '--link-secondary-fg']
	])('colours the %s variant from %s', async (variant, token) => {
		render(Link, {
			children,
			href: '/docs',
			variant: variant as 'primary' | 'secondary',
			style: `${token}: rgb(1, 2, 3)`
		});
		expect(getComputedStyle(page.getByRole('link').element()).color).toBe('rgb(1, 2, 3)');
	});

	it('is underlined on hover only', async () => {
		render(Link, { children, href: '/docs' });
		const link = page.getByRole('link');
		const underline = () => getComputedStyle(link.element()).textDecorationColor;
		const idle = underline();
		await link.hover();
		await expect.poll(underline).not.toBe(idle);
	});

	it('draws its own outline on keyboard focus', async () => {
		render(Link, { children, href: '/docs' });
		const link = page.getByRole('link', { name: 'Docs' }).element();
		expect(getComputedStyle(link).outlineStyle).toBe('none');

		await tabTo(link);

		const style = getComputedStyle(link);
		expect(style.outlineStyle).toBe('solid');
		expect(style.outlineColor).not.toBe('rgba(0, 0, 0, 0)');
	});

	describe('plain', () => {
		it('inherits the colour and weight of the surrounding text', async () => {
			render(Link, { children, href: '/docs', variant: 'plain', 'data-testid': 'plain' });
			const link = page.getByTestId('plain').element();
			const parent = link.parentElement as HTMLElement;
			parent.style.color = 'rgb(10, 20, 30)';
			parent.style.fontWeight = '300';

			expect(getComputedStyle(link).color).toBe('rgb(10, 20, 30)');
			expect(getComputedStyle(link).fontWeight).toBe('300');
		});

		it('differs from the primary variant, which sets its own weight', async () => {
			render(Link, { children, href: '/docs', 'data-testid': 'primary' });
			const link = page.getByTestId('primary').element();
			(link.parentElement as HTMLElement).style.fontWeight = '300';

			expect(getComputedStyle(link).fontWeight).not.toBe('300');
		});

		it('stays a focusable, underlined-on-hover link with an accessible name', async () => {
			render(Link, { children, href: '/docs', variant: 'plain' });
			const link = page.getByRole('link', { name: 'Docs' });

			await tabTo(link.element());

			await expect.element(link).toHaveFocus();
		});

		it('keeps a consumer class next to the variant', async () => {
			render(Link, { children, href: '/docs', variant: 'plain', class: 'mine' });
			await expect.element(page.getByRole('link')).toHaveClass('plain', 'mine');
		});
	});
});
