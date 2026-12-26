import { page } from 'vitest/browser';
import { createRawSnippet } from 'svelte';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';

import '#lib/styles/index.css';
import Button from '#lib/primitives/button/Button.svelte';
import { Card } from '#lib/primitives/card';

const src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="4" height="4"/%3E';
const label = (text: string) => createRawSnippet(() => ({ render: () => `<span>${text}</span>` }));
const byId = (id: string) => page.getByTestId(id).element() as HTMLElement;
const styleOf = (el: Element) => getComputedStyle(el);

/** Renders a card with a known radius and moves the parts into it, in order, as its first children. */
const cardWith = (parts: HTMLElement[], props: Record<string, unknown> = {}) => {
	render(Card.Root, { 'data-testid': 'card', style: '--card-radius: 12px', ...props });
	byId('card').prepend(...parts);
	return byId('card');
};

const wide = { orientation: 'horizontal', style: '--card-radius: 12px; width: 50rem' };

const media = () => {
	render(Card.Media, { src, alt: 'Cover' });
	return page.getByRole('img', { name: 'Cover' }).element().parentElement!;
};

const flushFooter = () => {
	render(Card.Footer, { 'data-testid': 'footer', flush: true });
	for (const name of ['Cancel', 'Save']) {
		render(Button, { children: label(name) });
		byId('footer').append(page.getByRole('button', { name }).element());
	}
	return byId('footer');
};

describe('the parts of a rounded card', () => {
	it('rounds media at the top with the card', () => {
		const image = media();
		cardWith([image]);

		expect(styleOf(image).borderTopLeftRadius).toBe('12px');
		expect(styleOf(image).borderTopRightRadius).toBe('12px');
		expect(styleOf(image).borderBottomLeftRadius).toBe('0px');
	});

	it('rounds media at the start of a horizontal card', async () => {
		const image = media();
		cardWith([image], wide);

		expect(styleOf(image).borderTopLeftRadius).toBe('12px');
		expect(styleOf(image).borderBottomLeftRadius).toBe('12px');
		await expect.poll(() => styleOf(image).borderTopRightRadius).toBe('0px');
	});

	it('rounds a divided header at the top with the card', () => {
		render(Card.Header, { 'data-testid': 'alone', divided: true });
		cardWith([byId('alone')]);

		expect(styleOf(byId('alone')).borderTopLeftRadius).toBe('12px');
		expect(styleOf(byId('alone')).borderTopRightRadius).toBe('12px');
	});

	it('rounds only the end corner of a divided header beside horizontal media', async () => {
		const image = media();
		render(Card.Header, { 'data-testid': 'header', divided: true });
		cardWith([image, byId('header')], wide);

		expect(styleOf(byId('header')).borderTopRightRadius).toBe('12px');
		await expect.poll(() => styleOf(byId('header')).borderTopLeftRadius).toBe('0px');
	});
});

describe('a flush footer', () => {
	it('gives its buttons square corners but the two the card rounds', () => {
		const footer = flushFooter();
		cardWith([footer]);
		const [first, last] = [...footer.querySelectorAll('button')].map(styleOf);

		expect(first.borderBottomLeftRadius).toBe('12px');
		expect(last.borderBottomRightRadius).toBe('12px');
		expect(first.borderBottomRightRadius).toBe('0px');
		expect(last.borderTopRightRadius).toBe('0px');
		expect(first.borderBottomStyle).toBe('none');
	});

	it('sits against the content without a fill or a gap', () => {
		render(Card.Content, { 'data-testid': 'content' });
		const footer = flushFooter();
		const card = cardWith([byId('content'), footer]);
		card.style.setProperty('--card-footer-bg', 'red');
		card.style.setProperty('--card-footer-join-padding', '16px');

		expect(styleOf(footer).paddingTop).toBe('0px');
		expect(styleOf(footer).backgroundColor).toBe('rgba(0, 0, 0, 0)');
	});
});

describe('the last part of a card', () => {
	it('pads the content when nothing follows it', () => {
		render(Card.Content, { 'data-testid': 'content' });
		const card = cardWith([byId('content')]);
		card.style.setProperty('--card-padding', '10px');
		card.style.setProperty('--card-padding-edge', '30px');

		expect(styleOf(byId('content')).paddingBottom).toBe('30px');
	});

	it('pads the end of the footer when nothing follows it', () => {
		render(Card.Footer, { 'data-testid': 'footer' });
		const card = cardWith([byId('footer')]);
		card.style.setProperty('--card-footer-padding', '10px');
		card.style.setProperty('--card-footer-padding-end', '30px');

		expect(styleOf(byId('footer')).paddingBottom).toBe('30px');
	});
});
