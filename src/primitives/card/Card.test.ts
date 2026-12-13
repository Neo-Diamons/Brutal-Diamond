import { page } from 'vitest/browser';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { createRawSnippet } from 'svelte';

import '../../styles/index.css';
import { tabTo } from '../../testing/focus';
import { Card } from '.';
import PanelHarness from './CardPanelHarness.test.svelte';

const text = (value: string) => createRawSnippet(() => ({ render: () => `<span>${value}</span>` }));

describe('Card', () => {
	it('renders its slots', async () => {
		render(Card.Root, { 'data-testid': 'card', children: text('card body') });
		await expect.element(page.getByTestId('card')).toHaveTextContent('card body');

		for (const [Part, name] of [
			[Card.Header, 'Header'],
			[Card.Content, 'Content'],
			[Card.Footer, 'Footer']
		] as const) {
			render(Part, { children: text(name) });
			await expect.element(page.getByText(name)).toBeInTheDocument();
		}
	});

	it('merges a custom class', async () => {
		render(Card.Root, { class: 'custom', 'data-testid': 'card', children: text('x') });
		await expect.element(page.getByTestId('card')).toHaveClass('card', 'custom');
	});

	it('replaces its shadow with the focus shadow when its tab panel has keyboard focus', async () => {
		document.body.style.setProperty('--shadow-card-focus', '6px 6px 0 rgb(1, 2, 3)');
		try {
			render(PanelHarness);
			const card = page.getByTestId('card').element();
			expect(getComputedStyle(card).boxShadow).not.toContain('rgb(1, 2, 3)');

			await tabTo(page.getByRole('tabpanel').element());

			await vi.waitFor(() => expect(getComputedStyle(card).boxShadow).toContain('rgb(1, 2, 3)'));
		} finally {
			document.body.style.removeProperty('--shadow-card-focus');
		}
	});
});

describe('CardFooter', () => {
	it('is not split by default', async () => {
		render(Card.Footer, { 'data-testid': 'footer', children: text('x') });
		await expect.element(page.getByTestId('footer')).not.toHaveClass('split');
	});

	it('splits the width equally between its buttons', async () => {
		const buttons = createRawSnippet(() => ({
			render: () =>
				'<span><button type="button" class="btn">One</button><button type="button" class="btn">Two</button></span>'
		}));
		render(Card.Footer, { split: true, 'data-testid': 'footer', children: buttons });

		await expect.element(page.getByTestId('footer')).toHaveClass('split');
		await expect.element(page.getByTestId('footer')).toHaveStyle({ display: 'grid' });
	});
});

describe('CardMedia', () => {
	it('shows the image when src loads', async () => {
		render(Card.Media, { src: 'data:image/gif;base64,R0lGODlhAQABAAAAACw=', alt: 'Preview' });
		await expect.element(page.getByRole('img', { name: 'Preview' })).toBeInTheDocument();
	});

	it('falls back to a placeholder when there is no src', async () => {
		render(Card.Media, { alt: 'Preview' });
		await expect.element(page.getByText('📷 Preview')).toBeVisible();
	});

	it('falls back to a placeholder when the image fails to load', async () => {
		render(Card.Media, { src: '/definitely-missing.jpg', alt: 'Preview' });
		await expect.element(page.getByText('📷 Preview')).toBeVisible();
	});

	it('sizes the media from the ratio', async () => {
		render(Card.Media, {
			src: 'data:image/gif;base64,R0lGODlhAQABAAAAACw=',
			alt: 'Preview',
			ratio: '2 / 1'
		});

		const img = page.getByRole('img', { name: 'Preview' }).element();
		const box = img.getBoundingClientRect();

		expect(box.width / box.height).toBeCloseTo(2, 0);
	});

	it('applies the fit to the image', async () => {
		render(Card.Media, {
			src: 'data:image/gif;base64,R0lGODlhAQABAAAAACw=',
			alt: 'Preview',
			fit: 'contain'
		});

		await expect
			.element(page.getByRole('img', { name: 'Preview' }))
			.toHaveStyle({ objectFit: 'contain' });
	});

	it('updates the placeholder text when alt changes', async () => {
		const { rerender } = await render(Card.Media, { alt: 'Preview' });

		await rerender({ alt: 'Cover' });

		await expect.element(page.getByText('📷 Cover')).toBeVisible();
	});
});
