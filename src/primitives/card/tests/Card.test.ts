import { page } from 'vitest/browser';
import { describe, expect, it, vi } from 'vitest';
import { cleanup, render } from 'vitest-browser-svelte';
import { createRawSnippet } from 'svelte';
import '#lib/styles/index.css';
import { tabTo } from '#lib/testing/focus';
import { Card } from '#lib/primitives/card';
import PanelHarness from './harness/CardPanel.test.svelte';
import MarginHarness from './harness/CardMargin.test.svelte';
import { text } from './helpers';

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

describe('Card as a link', () => {
	it('renders an anchor with the href and keeps its parts', async () => {
		render(Card.Root, { href: '/manga/1', 'aria-label': 'Open', children: text('body') });
		const link = page.getByRole('link', { name: 'Open' });
		await expect.element(link).toHaveAttribute('href', '/manga/1');
		await expect.element(link).toHaveClass('card');
	});

	it('stays a div without an href', async () => {
		render(Card.Root, { 'data-testid': 'card', children: text('body') });
		expect(page.getByTestId('card').element().tagName).toBe('DIV');
	});

	it('carries no outer margin', async () => {
		render(Card.Root, { 'data-testid': 'card', children: text('body') });
		const style = getComputedStyle(page.getByTestId('card').element());

		expect(style.marginTop).toBe('0px');
		expect(style.marginBottom).toBe('0px');
	});

	it('carries no outer margin as a link or when horizontal', async () => {
		render(Card.Root, { 'data-testid': 'link', href: '/x', children: text('body') });
		expect(getComputedStyle(page.getByTestId('link').element()).marginBottom).toBe('0px');
		cleanup();

		render(Card.Root, { 'data-testid': 'wide', orientation: 'horizontal', children: text('b') });
		expect(getComputedStyle(page.getByTestId('wide').element()).marginBottom).toBe('0px');
	});

	it('stacks siblings flush unless the container adds a gap', async () => {
		render(MarginHarness);
		const [first, second] = page.getByTestId('stacked-card').elements();
		const gap = second.getBoundingClientRect().top - first.getBoundingClientRect().bottom;

		expect(gap).toBe(0);
	});
});

describe('Card with a long body', () => {
	const text = (content: string) => createRawSnippet(() => ({ render: () => `<p>${content}</p>` }));

	it('scrolls the content instead of spilling out of a card of limited height', async () => {
		render(Card.Root, { 'data-testid': 'card', style: 'height: 8rem' });
		render(Card.Content, { 'aria-label': 'Terms', children: text('Long. '.repeat(400)) });
		const content = page.getByLabelText('Terms').element() as HTMLElement;
		page.getByTestId('card').element().append(content);

		expect(content.getBoundingClientRect().bottom).toBeLessThanOrEqual(
			page.getByTestId('card').element().getBoundingClientRect().bottom
		);
		await expect.poll(() => content.getAttribute('tabindex')).toBe('0');
	});

	it('separates the header only when it is divided', async () => {
		render(Card.Header, { 'data-testid': 'plain', children: text('Plain') });
		render(Card.Header, { 'data-testid': 'divided', divided: true, children: text('Divided') });

		const border = (id: string) =>
			getComputedStyle(page.getByTestId(id).element()).borderBottomStyle;

		expect(border('plain')).toBe('none');
		expect(border('divided')).not.toBe('none');
	});
});
