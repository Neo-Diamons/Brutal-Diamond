import { page } from 'vitest/browser';
import { describe, expect, it, onTestFinished, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { createRawSnippet } from 'svelte';

import '#lib/styles/index.css';
import '#lib/styles/theming/themes/outline.css';
import { setTheme } from '#lib/styles/theming/theme';
import { tabTo } from '#lib/testing/focus';
import FlushHarness from './CardFooterFlushHarness.test.svelte';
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
		document.body.style.setProperty('--card-focus-shadow', '6px 6px 0 rgb(1, 2, 3)');
		try {
			render(PanelHarness);
			const card = page.getByTestId('card').element();
			expect(getComputedStyle(card).boxShadow).not.toContain('rgb(1, 2, 3)');

			await tabTo(page.getByRole('tabpanel').element());

			await vi.waitFor(() => expect(getComputedStyle(card).boxShadow).toContain('rgb(1, 2, 3)'));
		} finally {
			document.body.style.removeProperty('--card-focus-shadow');
		}
	});
});

describe('CardFooter', () => {
	it('is not flush by default', async () => {
		render(Card.Footer, { 'data-testid': 'footer', children: text('x') });
		await expect.element(page.getByTestId('footer')).not.toHaveClass('flush');
	});

	it('shares the width equally between its buttons', async () => {
		const buttons = createRawSnippet(() => ({
			render: () =>
				'<span><button type="button" class="btn">One</button><button type="button" class="btn">Two</button></span>'
		}));
		render(Card.Footer, { flush: true, 'data-testid': 'footer', children: buttons });

		await expect.element(page.getByTestId('footer')).toHaveClass('flush');
		await expect.element(page.getByTestId('footer')).toHaveStyle({ display: 'grid' });
	});

	it('keeps its buttons inside the footer, overlapping only on their shared divider', async () => {
		render(FlushHarness);

		const footer = page.getByTestId('footer').element().getBoundingClientRect();
		const [first, second] = [...document.querySelectorAll('.btn')].map((button) =>
			button.getBoundingClientRect()
		);

		expect(first.left).toBeCloseTo(footer.left, 1);
		expect(first.right - second.left).toBeCloseTo(
			parseFloat(getComputedStyle(document.querySelector('.btn')!).borderRightWidth),
			1
		);
		expect(second.right).toBeCloseTo(footer.right, 1);
	});

	it('gives each button its own side of the divider, so it moves with the hovered one', async () => {
		render(FlushHarness);

		const [first, second] = [...document.querySelectorAll('.btn')].map((button) =>
			getComputedStyle(button)
		);

		expect(parseFloat(first.borderRightWidth)).toBeGreaterThan(0);
		expect(parseFloat(second.borderLeftWidth)).toBeGreaterThan(0);
	});
});

describe('CardFooter flush in the outline theme', () => {
	it('draws one divider, without overlapping its buttons', async () => {
		await setTheme('outline');
		onTestFinished(() => {
			delete document.documentElement.dataset.theme;
		});
		render(FlushHarness);

		const buttons = [...document.querySelectorAll('.btn')];
		const [first, second] = buttons.map((button) => button.getBoundingClientRect());

		expect(first.right).toBeCloseTo(second.left, 1);
		expect(parseFloat(getComputedStyle(buttons[1]).borderLeftWidth)).toBe(0);
		expect(parseFloat(getComputedStyle(buttons[0]).borderRightWidth)).toBeGreaterThan(0);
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
