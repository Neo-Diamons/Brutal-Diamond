import { page } from 'vitest/browser';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { createRawSnippet } from 'svelte';
import '#lib/styles/index.css';
import Button from '#lib/primitives/button/Button.svelte';
import { Card } from '#lib/primitives/card';
import { text } from './helpers';

describe('Card', () => {
	describe('overlay', () => {
		const src =
			'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="3" height="4"/%3E';
		const rect = (element: Element) => element.getBoundingClientRect();

		const overlayCard = (ratio?: string) => {
			render(Card.Root, {
				'data-testid': 'card',
				overlay: true,
				orientation: 'horizontal',
				style: 'width: 300px'
			});
			render(Card.Media, { src, alt: 'Cover', ratio });
			render(Card.Content, { 'data-testid': 'content', children: text('Body') });
			const card = page.getByTestId('card').element();
			const media = page.getByRole('img', { name: 'Cover' }).element().parentElement!;
			const content = page.getByTestId('content').element();
			card.prepend(media, content);
			return { card: rect(card), media: rect(media), content: rect(content) };
		};

		it('puts the content over the lower part of the media', () => {
			const { card, media, content } = overlayCard();

			expect(content.top).toBeGreaterThan(media.top);
			expect(content.bottom).toBeCloseTo(media.bottom, 0);
			expect(media.height).toBeGreaterThan(card.height * 0.9);
		});

		it('changes nothing without media', () => {
			render(Card.Root, { 'data-testid': 'card', overlay: true });
			render(Card.Content, { 'data-testid': 'content', children: text('Body') });
			const card = page.getByTestId('card').element();
			const content = page.getByTestId('content').element();
			card.prepend(content);

			expect(getComputedStyle(card).display).toBe('flex');
			expect(getComputedStyle(content).color).toBe(getComputedStyle(card).color);
			expect(getComputedStyle(content).backgroundColor).toBe('rgba(0, 0, 0, 0)');
		});

		it('lightens the text but leaves buttons as they are', () => {
			const colours = (name: string) => {
				const style = getComputedStyle(page.getByRole('button', { name }).element());
				return [style.color, style.backgroundColor, style.borderTopColor];
			};
			render(Card.Root, { 'data-testid': 'card', overlay: true });
			render(Card.Media, { src, alt: 'Cover' });
			render(Card.Footer, { 'data-testid': 'footer' });
			for (const variant of ['primary', 'outline'] as const) {
				render(Button, { variant, children: text(`${variant} inside`) });
				render(Button, { variant, children: text(`${variant} outside`) });
			}
			const footer = page.getByTestId('footer').element();
			for (const name of ['primary inside', 'outline inside']) {
				footer.append(page.getByRole('button', { name }).element());
			}
			const media = page.getByRole('img', { name: 'Cover' }).element().parentElement!;
			page.getByTestId('card').element().prepend(media, footer);

			expect(getComputedStyle(footer).color).toBe('oklch(1 0 0)');
			expect(colours('primary inside')).toEqual(colours('primary outside'));
			expect(colours('outline inside')).toEqual(colours('outline outside'));
		});

		it('keeps a divided header and a flush footer on the shade, inside the corners', () => {
			render(Card.Root, {
				'data-testid': 'card',
				overlay: true,
				href: '/post',
				style: '--card-radius: 12px; --card-overlay-bg: rgb(1, 2, 3)'
			});
			render(Card.Media, { src, alt: 'Cover' });
			render(Card.Header, { 'data-testid': 'header', divided: true, children: text('Title') });
			render(Card.Footer, { 'data-testid': 'footer', flush: true });
			const card = page.getByTestId('card').element();
			const header = page.getByTestId('header').element();
			const footer = page.getByTestId('footer').element();
			const media = page.getByRole('img', { name: 'Cover' }).element().parentElement!;
			card.prepend(media, header, footer);

			expect(getComputedStyle(header).backgroundColor).toBe('rgb(1, 2, 3)');
			expect(getComputedStyle(footer).backgroundColor).toBe('rgb(1, 2, 3)');
			expect(getComputedStyle(footer).borderBottomLeftRadius).toBe('12px');
			expect(getComputedStyle(media).borderTopLeftRadius).toBe('12px');
			expect(getComputedStyle(media).borderBottomRightRadius).toBe('12px');
		});

		it('sizes the card from the media ratio', () => {
			const { media } = overlayCard('3 / 4');

			expect(media.height).toBeCloseTo((media.width * 4) / 3, 0);
		});

		it('keeps part of the media above tall content', () => {
			render(Card.Root, { 'data-testid': 'card', overlay: true });
			render(Card.Media, { src, alt: 'Cover' });
			render(Card.Content, {
				'data-testid': 'content',
				children: createRawSnippet(() => ({
					render: () => '<div style="height: 400px; flex-shrink: 0">Tall</div>'
				}))
			});
			const card = page.getByTestId('card').element();
			const content = page.getByTestId('content').element();
			card.prepend(page.getByRole('img', { name: 'Cover' }).element().parentElement!, content);

			expect(rect(content).top - rect(card).top).toBeGreaterThanOrEqual(64);
			expect(rect(content).height).toBeGreaterThan(400);
		});
	});
});
