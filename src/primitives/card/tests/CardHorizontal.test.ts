import { page } from 'vitest/browser';
import { describe, expect, it, vi } from 'vitest';
import { cleanup, render } from 'vitest-browser-svelte';
import { tick } from 'svelte';
import '#lib/styles/index.css';
import { tabTo } from '#lib/testing/focus';
import { Card } from '#lib/primitives/card';
import NarrowHarness from './harness/CardNarrow.test.svelte';
import HorizontalHarness from './harness/CardHorizontal.test.svelte';
import { text } from './helpers';

describe('Card', () => {
	describe('horizontal', () => {
		const rect = (locator: ReturnType<typeof page.getByText>) =>
			locator.element().getBoundingClientRect();
		const mediaRect = () =>
			page.getByRole('img', { name: 'Cover' }).element().parentElement!.getBoundingClientRect();
		const cardRect = () => page.getByTestId('card').element().getBoundingClientRect();

		it('is vertical by default', async () => {
			render(Card.Root, { 'data-testid': 'card', children: text('x') });
			await expect
				.element(page.getByTestId('card'))
				.toHaveAttribute('data-orientation', 'vertical');
		});

		it('keeps the media above the content when vertical', async () => {
			render(HorizontalHarness, { orientation: 'vertical', tall: false });
			expect(mediaRect().bottom).toBeLessThanOrEqual(rect(page.getByText('Body')).top);
			expect(mediaRect().width).toBeCloseTo(cardRect().width - 6, -1);
		});

		it('stacks the media above the other parts in a narrow container', async () => {
			render(HorizontalHarness, { width: '20rem', tall: false });
			await tick();
			expect(mediaRect().bottom).toBeLessThanOrEqual(rect(page.getByText('Body')).top);
			expect(mediaRect().width).toBeCloseTo(cardRect().width - 6, -1);
		});

		it('follows its container, not the viewport', async () => {
			render(HorizontalHarness, { width: '20rem', tall: false });
			await tick();
			const narrow = mediaRect().width / cardRect().width;
			cleanup();
			render(HorizontalHarness, { width: '40rem', tall: false });
			const wide = mediaRect().width / cardRect().width;

			expect(wide).toBeLessThan(0.5);
			expect(narrow).toBeGreaterThan(0.9);
		});

		it('stacks below --card-breakpoint, whatever its value', async () => {
			render(HorizontalHarness, {
				width: '20rem',
				tall: false,
				style: '--card-breakpoint: 10rem'
			});
			expect(mediaRect().width).toBeLessThan(cardRect().width / 2);
		});

		it('tells its parts, and the parent that binds it, whether it is narrow', async () => {
			render(NarrowHarness, { width: '20rem' });
			await expect.element(page.getByText('Compact')).toBeVisible();
			await expect.element(page.getByText('bound narrow')).toBeVisible();

			cleanup();
			render(NarrowHarness, { width: '50rem' });
			await expect.element(page.getByText('Roomy')).toBeVisible();
			await expect.element(page.getByText('bound wide')).toBeVisible();
		});

		it('starts from the narrow it is given, until it is measured', async () => {
			render(NarrowHarness, { width: '50rem', start: true });
			await expect.element(page.getByText('Roomy')).toBeVisible();
		});

		it('puts the media beside the other parts', async () => {
			render(HorizontalHarness, { header: true, tall: false });
			const content = rect(page.getByText('Body'));

			expect(mediaRect().right).toBeLessThanOrEqual(content.left);
			expect(rect(page.getByText('Title')).left).toBe(content.left);
			expect(rect(page.getByText('Actions')).left).toBe(content.left);
			expect(rect(page.getByText('Title')).bottom).toBeLessThanOrEqual(content.top);
			expect(rect(page.getByText('Actions')).top).toBeGreaterThanOrEqual(content.bottom);
		});

		it('makes the media as tall as the card', async () => {
			render(HorizontalHarness, { header: true, tall: false });
			expect(mediaRect().height).toBeGreaterThanOrEqual(cardRect().height - 8);
		});

		it('sizes the media column with --card-media-width', async () => {
			render(HorizontalHarness, { style: 'width: 40rem; --card-media-width: 25%', tall: false });
			expect(mediaRect().width).toBeCloseTo(cardRect().width / 4, -1);
		});

		it('keeps a minimum media height when the content is short', async () => {
			render(HorizontalHarness, { content: false, footer: false });
			expect(mediaRect().height).toBeGreaterThanOrEqual(140);
		});

		it('sizes the media by its ratio', async () => {
			render(HorizontalHarness, { ratio: '1 / 2', tall: false, header: true, mediaWidth: '10rem' });
			expect(mediaRect().width).toBeCloseTo(160, 0);
			expect(mediaRect().height).toBeCloseTo(320, 0);
			expect(cardRect().height).toBeGreaterThanOrEqual(320);
			expect(rect(page.getByText('Actions')).bottom).toBeGreaterThan(cardRect().bottom - 40);
		});

		it('sizes the media column with mediaWidth', async () => {
			render(HorizontalHarness, { mediaWidth: '12rem', tall: false, style: 'width: 40rem' });
			expect(mediaRect().width).toBeCloseTo(192, 0);
		});

		it('fills the media column with the placeholder of a broken image', async () => {
			render(HorizontalHarness, { tall: false, header: true });
			const fallback = page.getByRole('img', { name: 'Cover' }).element().getBoundingClientRect();
			expect(fallback.height).toBeCloseTo(mediaRect().height, 0);
			expect(fallback.width).toBeCloseTo(mediaRect().width - 3, -1);
		});

		it('uses the full width without media', async () => {
			render(HorizontalHarness, { media: false, tall: false });
			const content = rect(page.getByText('Body'));
			expect(content.width).toBeGreaterThan(cardRect().width - 12);
		});

		it('renders without a header, content or footer', async () => {
			render(HorizontalHarness, { header: false, tall: false });
			expect(rect(page.getByText('Body')).left).toBeGreaterThan(mediaRect().right - 1);

			render(HorizontalHarness, { footer: false, tall: false });
			render(HorizontalHarness, { content: false, header: true });
			render(HorizontalHarness, { content: false, header: false, footer: false });
			await expect.element(page.getByText('Title')).toBeInTheDocument();
		});

		it('pins the footer to the bottom of a card taller than its content', async () => {
			render(HorizontalHarness, { style: 'height: 20rem', tall: false, header: true });
			expect(rect(page.getByText('Actions')).bottom).toBeGreaterThan(cardRect().bottom - 40);
			expect(cardRect().height).toBeCloseTo(320, -1);
		});

		it('pins the footer to the bottom when there is no content', async () => {
			render(HorizontalHarness, { style: 'height: 20rem', content: false, header: true });
			expect(rect(page.getByText('Actions')).bottom).toBeGreaterThan(cardRect().bottom - 40);
			expect(rect(page.getByText('Title')).top).toBeLessThan(cardRect().top + 40);
		});

		it('scrolls only the content of a card with a set height', async () => {
			render(HorizontalHarness, { style: 'height: 20rem', header: true });
			const content = page.getByText('Body').element();
			const before = rect(page.getByText('Actions'));

			expect(cardRect().height).toBeCloseTo(320, -1);
			expect(content.scrollHeight).toBeGreaterThan(content.clientHeight);
			content.scrollTop = 100;
			await vi.waitFor(() => expect(content.scrollTop).toBe(100));
			expect(rect(page.getByText('Actions')).top).toBe(before.top);
			expect(rect(page.getByText('Title')).top).toBeLessThan(cardRect().top + 40);
			expect(mediaRect().height).toBeCloseTo(cardRect().height - 6, -1);
		});

		it('makes scrolling content focusable, and only then', async () => {
			render(HorizontalHarness, { style: 'height: 20rem', header: true });
			const content = page.getByText('Body').element();
			await vi.waitFor(() => expect(content).toHaveAttribute('tabindex', '0'));
			await tabTo(content);
			expect(document.activeElement).toBe(content);
		});

		it('keeps content that fits out of the tab order', async () => {
			render(HorizontalHarness, { style: 'height: 30rem', tall: false });
			await new Promise((resolve) => setTimeout(resolve, 50));
			expect(page.getByText('Body').element()).not.toHaveAttribute('tabindex');
		});

		it('stops growing at the viewport height and scrolls its content', async () => {
			render(HorizontalHarness, { header: true });
			const content = page.getByText('Body').element();
			expect(cardRect().height).toBeLessThanOrEqual(window.innerHeight * 0.9 + 1);
			expect(content.scrollHeight).toBeGreaterThan(content.clientHeight);
			expect(rect(page.getByText('Actions')).bottom).toBeLessThanOrEqual(cardRect().bottom);
		});

		it('follows --card-horizontal-max-height', async () => {
			render(HorizontalHarness, { header: true, style: '--card-horizontal-max-height: 25rem' });
			expect(cardRect().height).toBeCloseTo(400, -1);
		});

		it('grows to fit content that is shorter than the maximum height', async () => {
			render(HorizontalHarness, { header: true, tall: false });
			expect(cardRect().height).toBeLessThan(window.innerHeight * 0.9);
		});

		it('keeps a minimum content height in a very short card', async () => {
			render(HorizontalHarness, { header: true, style: 'height: 4rem' });
			const content = page.getByText('Body').element();
			expect(content.clientHeight).toBeGreaterThanOrEqual(120);
			expect(rect(page.getByText('Actions')).top).toBeGreaterThanOrEqual(
				content.getBoundingClientRect().bottom
			);
		});

		it('follows --card-content-min-height', async () => {
			render(HorizontalHarness, {
				header: true,
				style: 'height: 4rem; --card-content-min-height: 12rem'
			});
			expect(page.getByText('Body').element().clientHeight).toBeGreaterThanOrEqual(190);
		});

		it('puts the media on the inline start side in right-to-left', async () => {
			render(HorizontalHarness, { dir: 'rtl', tall: false });
			expect(mediaRect().left).toBeGreaterThan(rect(page.getByText('Body')).left);
		});

		it('merges a custom class and passes attributes through', async () => {
			render(Card.Root, {
				orientation: 'horizontal',
				class: 'custom',
				'aria-label': 'Item',
				'data-testid': 'card',
				children: text('x')
			});
			await expect.element(page.getByTestId('card')).toHaveClass('card', 'custom');
			await expect.element(page.getByTestId('card')).toHaveAttribute('aria-label', 'Item');
			await expect
				.element(page.getByTestId('card'))
				.toHaveAttribute('data-orientation', 'horizontal');
		});
	});
});
