import { page } from 'vitest/browser';
import { describe, expect, it, onTestFinished, vi } from 'vitest';
import { cleanup, render } from 'vitest-browser-svelte';
import { createRawSnippet } from 'svelte';

import '#lib/styles/index.css';
import Button from '#lib/primitives/button/Button.svelte';
import { tabTo } from '#lib/testing/focus';
import FlushHarness from './harness/CardFooterFlush.test.svelte';
import { Card } from '#lib/primitives/card';
import NarrowHarness from './harness/CardNarrow.test.svelte';
import HorizontalHarness from './harness/CardHorizontal.test.svelte';
import PanelHarness from './harness/CardPanel.test.svelte';
import ActionsHarness from './harness/CardHeaderActions.test.svelte';
import MarginHarness from './harness/CardMargin.test.svelte';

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
			expect(mediaRect().bottom).toBeLessThanOrEqual(rect(page.getByText('Body')).top);
			expect(mediaRect().width).toBeCloseTo(cardRect().width - 6, -1);
		});

		it('follows its container, not the viewport', async () => {
			render(HorizontalHarness, { width: '20rem', tall: false });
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
