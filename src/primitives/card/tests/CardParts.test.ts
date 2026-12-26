import { page } from 'vitest/browser';
import { describe, expect, it, onTestFinished, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { createRawSnippet } from 'svelte';
import '#lib/styles/index.css';
import FlushHarness from './harness/CardFooterFlush.test.svelte';
import { Card } from '#lib/primitives/card';
import ActionsHarness from './harness/CardHeaderActions.test.svelte';
import { text } from './helpers';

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

describe('CardMedia', () => {
	it('shows the image when src loads', async () => {
		render(Card.Media, { src: 'data:image/gif;base64,R0lGODlhAQABAAAAACw=', alt: 'Preview' });
		await expect.element(page.getByRole('img', { name: 'Preview' })).toBeInTheDocument();
	});

	it('falls back to a placeholder when there is no src', async () => {
		render(Card.Media, { alt: 'Preview' });
		await expect.element(page.getByText('Preview')).toBeVisible();
	});

	it('falls back to a placeholder when the image fails to load', async () => {
		render(Card.Media, { src: '/definitely-missing.jpg', alt: 'Preview' });
		await expect.element(page.getByText('Preview')).toBeVisible();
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

		await expect.element(page.getByText('Cover')).toBeVisible();
	});
});

describe('Card.Header actions', () => {
	const title = createRawSnippet(() => ({ render: () => '<h3>Title</h3>' }));
	const actions = createRawSnippet(() => ({ render: () => '<button type="button">Edit</button>' }));

	it('shows the actions beside the title, at the end', async () => {
		render(Card.Header, { children: title, actions });

		const heading = page.getByRole('heading', { name: 'Title' }).element().getBoundingClientRect();
		const button = page.getByRole('button', { name: 'Edit' }).element().getBoundingClientRect();

		expect(button.left).toBeGreaterThanOrEqual(heading.right);
		expect(
			Math.abs(button.top + button.height / 2 - (heading.top + heading.height / 2))
		).toBeLessThan(heading.height);
	});

	it('keeps the actions reachable and operable', async () => {
		const onclick = vi.fn();
		const clickable = createRawSnippet(() => ({
			render: () => '<button type="button">Edit</button>',
			setup: (node) => node.addEventListener('click', onclick)
		}));
		render(Card.Header, { children: title, actions: clickable });

		await page.getByRole('button', { name: 'Edit' }).click();

		expect(onclick).toHaveBeenCalledOnce();
	});

	it('renders no actions area without actions', async () => {
		render(Card.Header, { 'data-testid': 'header', children: title });

		const header = page.getByTestId('header').element();
		expect(header.querySelector('.actions')).toBeNull();
		expect(getComputedStyle(header).display).toBe('block');
	});

	it('renders actions without a title', async () => {
		render(Card.Header, { actions });

		await expect.element(page.getByRole('button', { name: 'Edit' })).toBeVisible();
	});

	it('lets a long title shrink and wrap instead of pushing the actions out', async () => {
		const long = createRawSnippet(() => ({
			render: () => `<h3>${'Very long title '.repeat(40)}</h3>`
		}));
		render(ActionsHarness, { title: long, actions });

		const root = page
			.getByRole('button', { name: 'Edit' })
			.element()
			.closest('.card') as HTMLElement;
		const button = page.getByRole('button', { name: 'Edit' }).element().getBoundingClientRect();

		expect(button.right).toBeLessThanOrEqual(root.getBoundingClientRect().right);
		expect(button.width).toBeGreaterThan(20);
	});

	it('mirrors in right-to-left', async () => {
		document.documentElement.dir = 'rtl';
		onTestFinished(() => document.documentElement.removeAttribute('dir'));
		render(Card.Header, { children: title, actions });

		const heading = page.getByRole('heading', { name: 'Title' }).element().getBoundingClientRect();
		const button = page.getByRole('button', { name: 'Edit' }).element().getBoundingClientRect();

		expect(button.right).toBeLessThanOrEqual(heading.left);
	});

	it('keeps the consumer class and attributes on the header', async () => {
		render(Card.Header, {
			children: title,
			actions,
			class: 'mine',
			'data-testid': 'header'
		});

		await expect.element(page.getByTestId('header')).toHaveClass('card-header', 'mine');
	});
});
