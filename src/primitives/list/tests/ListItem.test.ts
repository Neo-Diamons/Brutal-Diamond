import { page } from 'vitest/browser';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { createRawSnippet } from 'svelte';

import { hasFocusShadow, hidesDefaultRing, pinFocusTokens, tabTo } from '#lib/testing/focus';
import '#lib/styles/index.css';
import { LIST } from '#lib/primitives/list/context';
import ListItem from '#lib/primitives/list/ListItem.svelte';

const children = createRawSnippet(() => ({ render: () => '<span>Inbox</span>' }));

describe('ListItem', () => {
	it('shows the badge and content', async () => {
		render(ListItem, { badge: '3', children });

		await expect.element(page.getByText('3')).toBeInTheDocument();
		await expect.element(page.getByText('Inbox')).toBeInTheDocument();
	});

	it('takes its corner radius from --radius', async () => {
		document.body.style.setProperty('--radius', '7px');
		try {
			render(ListItem, { children });

			expect(getComputedStyle(page.getByRole('button').element()).borderTopLeftRadius).toBe('7px');
		} finally {
			document.body.style.removeProperty('--radius');
		}
	});

	it('draws the active item with --list-current-border and a --list-current gradient', async () => {
		document.body.style.setProperty('--list-current-border', '5px solid rgb(1, 2, 3)');
		document.body.style.setProperty('--list-current', 'linear-gradient(red, blue)');
		try {
			render(ListItem, { active: true, children });

			const style = getComputedStyle(page.getByRole('button').element());
			expect(style.borderTopColor).toBe('rgb(1, 2, 3)');
			expect(style.borderTopWidth).toBe('5px');
			expect(style.backgroundImage).toContain('linear-gradient');
		} finally {
			document.body.style.removeProperty('--list-current-border');
			document.body.style.removeProperty('--list-current');
		}
	});

	it('centres an icon and its label in a spaced row', () => {
		const withIcon = createRawSnippet(() => ({
			render: () => '<span style="display: contents"><svg width="16" height="16"></svg>Inbox</span>'
		}));
		render(ListItem, { children: withIcon });

		const content = document.querySelector('svg')!.closest('.content')!;
		const icon = content.querySelector('svg')!;
		icon.parentElement!.replaceWith(...icon.parentElement!.childNodes);

		const style = getComputedStyle(content);
		expect(style.display).toBe('flex');
		expect(style.alignItems).toBe('center');
		expect(parseFloat(style.columnGap)).toBeGreaterThan(0);
	});

	it('keeps content without an icon inline', () => {
		render(ListItem, { children });

		expect(getComputedStyle(page.getByText('Inbox').element().parentElement!).display).not.toBe(
			'flex'
		);
	});

	it('lays its content out with the --list-content-* tokens', async () => {
		document.body.style.setProperty('--list-content-display', 'flex');
		document.body.style.setProperty('--list-content-align', 'center');
		document.body.style.setProperty('--list-content-gap', '9px');
		try {
			render(ListItem, { children });

			const style = getComputedStyle(page.getByText('Inbox').element().parentElement!);
			expect(style.display).toBe('flex');
			expect(style.alignItems).toBe('center');
			expect(style.columnGap).toBe('9px');
		} finally {
			for (const name of ['display', 'align', 'gap'])
				document.body.style.removeProperty(`--list-content-${name}`);
		}
	});

	it('does not fire onclick when disabled', async () => {
		const onclick = vi.fn();
		render(ListItem, { disabled: true, onclick, children });

		await expect.element(page.getByRole('button')).toBeDisabled();
		await page.getByRole('button').click({ force: true });
		expect(onclick).not.toHaveBeenCalled();
	});

	it('marks a disabled link and takes it out of the tab order', async () => {
		render(ListItem, { href: '#nowhere', disabled: true, children });

		const link = page.getByRole('link', { name: 'Inbox' });
		await expect.element(link).toHaveAttribute('aria-disabled', 'true');
		await expect.element(link).toHaveAttribute('tabindex', '-1');
	});

	it('does not fire onclick or navigate when a link is disabled', async () => {
		const onclick = vi.fn();
		render(ListItem, { href: '#nowhere', disabled: true, onclick, children });

		await page.getByRole('link', { name: 'Inbox' }).click({ force: true });

		expect(onclick).not.toHaveBeenCalled();
		expect(location.hash).not.toBe('#nowhere');
	});

	it('still fires onclick on an enabled link', async () => {
		const onclick = vi.fn((event: MouseEvent) => event.preventDefault());
		render(ListItem, { href: '#ok', onclick, children });

		await page.getByRole('link', { name: 'Inbox' }).click();

		expect(onclick).toHaveBeenCalledOnce();
	});

	it('greys a disabled item with the shared disabled tokens', async () => {
		document.body.style.setProperty('--color-disabled', 'rgb(1, 2, 3)');
		document.body.style.setProperty('--color-border-disabled', 'rgb(4, 5, 6)');
		try {
			render(ListItem, { disabled: true, active: true, children });

			const style = getComputedStyle(page.getByRole('button').element());
			expect(style.color).toBe('rgb(1, 2, 3)');
			expect(style.borderTopColor).toBe('rgb(4, 5, 6)');
			expect(style.cursor).toBe('not-allowed');
		} finally {
			document.body.style.removeProperty('--color-disabled');
			document.body.style.removeProperty('--color-border-disabled');
		}
	});

	it('exposes the active state to assistive tech', async () => {
		render(ListItem, { active: true, children });
		await expect.element(page.getByRole('button')).toHaveAttribute('aria-pressed', 'true');
	});

	it('shows a second line under the content', async () => {
		render(ListItem, { description: 'Three unread', children });

		await expect.element(page.getByText('Three unread')).toBeVisible();
	});

	it('is a real link when given an href', async () => {
		render(ListItem, {
			props: { href: '/docs', target: '_blank', rel: 'noreferrer noopener', children }
		});

		const link = page.getByRole('link', { name: 'Inbox' });
		await expect.element(link).toHaveAttribute('href', '/docs');
		await expect.element(link).toHaveAttribute('target', '_blank');
		await expect.element(link).toHaveAttribute('rel', 'noreferrer noopener');
		await expect.element(page.getByRole('button')).not.toBeInTheDocument();
	});

	it('marks an active link as the current page', async () => {
		render(ListItem, { href: '/docs', active: true, children });

		const link = page.getByRole('link', { name: 'Inbox' });
		await expect.element(link).toHaveAttribute('aria-current', 'page');
		await expect.element(link).not.toHaveAttribute('aria-pressed');
	});

	it('shows a badge and a description on a link as on a button', async () => {
		render(ListItem, { href: '/docs', badge: '3', description: 'Three unread', children });

		const link = page.getByRole('link');
		await expect.element(link.getByText('3')).toBeVisible();
		await expect.element(link.getByText('Three unread')).toBeVisible();
	});

	it('calls onclick', async () => {
		const onclick = vi.fn();
		render(ListItem, { onclick, children });

		await page.getByRole('button').click();

		expect(onclick).toHaveBeenCalledOnce();
	});

	it('calls onclick on a link', async () => {
		const onclick = vi.fn((event: MouseEvent) => event.preventDefault());
		render(ListItem, { href: '/docs', onclick, children });

		await page.getByRole('link').click();

		expect(onclick).toHaveBeenCalledOnce();
	});

	describe('inside an ordered list', () => {
		const context = new Map([[LIST, { ordered: true }]]);
		const row = () => page.getByRole('listitem').element();

		it('shows its number when it has no badge', async () => {
			render(ListItem, { props: { children }, context });

			const number = row().querySelector('.badge.number')!;
			expect(getComputedStyle(number, '::before').content).toBe('counter(bd-list-item)');
		});

		it('keeps its own badge instead of a number, but still counts', async () => {
			render(ListItem, { props: { badge: '★', children }, context });

			expect(row().querySelector('.number')).toBeNull();
			expect(getComputedStyle(row()).counterIncrement).toBe('bd-list-item 1');
		});

		it('numbers links the same way as buttons', async () => {
			render(ListItem, { props: { href: '/docs', children }, context });
			expect(row().querySelector('a .badge.number')).not.toBeNull();
		});
	});

	it('adds no number outside an ordered list', async () => {
		render(ListItem, { children });
		expect(page.getByRole('listitem').element().querySelector('.badge')).toBeNull();
	});

	it('lifts and shows the focus shadow on keyboard focus', async () => {
		const unpin = pinFocusTokens();
		try {
			render(ListItem, { children });
			const item = page.getByRole('button', { name: 'Inbox' }).element();
			expect(hasFocusShadow(item)).toBe(false);

			await tabTo(item);

			await vi.waitFor(() => expect(hasFocusShadow(item)).toBe(true));
			await vi.waitFor(() => expect(getComputedStyle(item).transform).not.toBe('none'));
			expect(hidesDefaultRing(item)).toBe(true);
		} finally {
			unpin();
		}
	});
});
