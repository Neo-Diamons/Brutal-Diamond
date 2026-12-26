import { page } from 'vitest/browser';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { createRawSnippet } from 'svelte';

import '#lib/styles/index.css';
import Badge from '#lib/primitives/badge/Badge.svelte';

const children = createRawSnippet(() => ({ render: () => '<span>New</span>' }));
const badge = () => page.getByTestId('badge');

describe('Badge', () => {
	it('renders its content', async () => {
		render(Badge, { 'data-testid': 'badge', children });

		await expect.element(badge()).toHaveTextContent('New');
	});

	it('is primary by default', async () => {
		render(Badge, { 'data-testid': 'badge', children });

		await expect.element(badge()).toHaveClass('primary');
	});

	it.each(['primary', 'secondary', 'outline', 'destructive'] as const)(
		'marks the %s variant with a class',
		async (variant) => {
			render(Badge, { 'data-testid': 'badge', variant, children });

			await expect.element(badge()).toHaveClass(variant);
		}
	);

	it('merges a custom class', async () => {
		render(Badge, { 'data-testid': 'badge', class: 'extra', children });

		await expect.element(badge()).toHaveClass('extra', 'badge');
	});

	it.each(['primary', 'destructive'] as const)(
		'draws a filled %s badge border from --button-filled-border-color',
		async (variant) => {
			render(Badge, {
				'data-testid': 'badge',
				variant,
				children,
				style: '--button-filled-border-color: rgb(1, 2, 3)'
			});

			expect(getComputedStyle(badge().element()).borderTopColor).toBe('rgb(1, 2, 3)');
		}
	);

	it('applies a custom fill', async () => {
		render(Badge, { 'data-testid': 'badge', fill: 'rgb(0, 128, 0)', children });

		await expect.element(badge()).toHaveStyle({ backgroundColor: 'rgb(0, 128, 0)' });
	});

	it('keeps a consumer style next to the fill', async () => {
		render(Badge, {
			'data-testid': 'badge',
			fill: 'rgb(0, 128, 0)',
			style: 'opacity: 0.5',
			children
		});

		await expect
			.element(badge())
			.toHaveStyle({ opacity: '0.5', backgroundColor: 'rgb(0, 128, 0)' });
	});
});
