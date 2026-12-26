import { cdp, page } from 'vitest/browser';
import { afterEach, describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';

import '#lib/styles/index.css';
import '#lib/styles/theming/modes/dark.css';
import Skeleton from '#lib/primitives/skeleton/Skeleton.svelte';
import SkeletonHarness from './harness/Skeleton.test.svelte';

const skeleton = () => page.getByTestId('skeleton');

describe('Skeleton', () => {
	it('is hidden from assistive technology', async () => {
		render(Skeleton, { 'data-testid': 'skeleton' });

		await expect.element(skeleton()).toHaveAttribute('aria-hidden', 'true');
	});

	it('is a text line by default', async () => {
		render(Skeleton, { 'data-testid': 'skeleton' });

		await expect.element(skeleton()).toHaveClass('text');
	});

	it('fills the width of its parent by default', async () => {
		render(Skeleton, { 'data-testid': 'skeleton' });
		const element = skeleton().element();

		expect(element.getBoundingClientRect().width).toBe(element.parentElement!.clientWidth);
	});

	it('takes a custom width and height', async () => {
		render(Skeleton, { shape: 'rect', width: '120px', height: '40px', 'data-testid': 'skeleton' });
		const box = skeleton().element().getBoundingClientRect();

		expect(box.width).toBe(120);
		expect(box.height).toBe(40);
	});

	it('is round and square when it is a circle', async () => {
		render(Skeleton, { shape: 'circle', width: '48px', 'data-testid': 'skeleton' });
		const element = skeleton().element();
		const box = element.getBoundingClientRect();

		expect(box.width).toBe(48);
		expect(box.height).toBe(48);
		expect(getComputedStyle(element).borderTopLeftRadius).toBe('50%');
	});

	it('keeps a consumer style next to its size', async () => {
		render(Skeleton, { width: '80px', style: 'margin: 3px', 'data-testid': 'skeleton' });
		const element = skeleton().element();

		expect(element.getBoundingClientRect().width).toBe(80);
		expect(getComputedStyle(element).marginTop).toBe('3px');
	});

	it('merges a custom class and native attributes', async () => {
		render(Skeleton, { class: 'extra', id: 'loading', 'data-testid': 'skeleton' });

		await expect.element(skeleton()).toHaveClass('extra', 'skeleton');
		await expect.element(skeleton()).toHaveAttribute('id', 'loading');
	});

	it('lets a consumer restyle it through its tokens', async () => {
		render(Skeleton, {
			style: '--skeleton-bg: rgb(255, 0, 0)',
			'data-testid': 'skeleton'
		});

		expect(getComputedStyle(skeleton().element()).backgroundColor).toBe('rgb(255, 0, 0)');
	});
});

describe('Skeleton lines', () => {
	it('renders one line by default', async () => {
		render(Skeleton, { 'data-testid': 'skeleton' });

		expect(skeleton().element().querySelectorAll('.skeleton')).toHaveLength(0);
	});

	it('renders the requested number of lines with a shorter last one', async () => {
		render(Skeleton, { lines: 3, 'data-testid': 'skeleton' });
		const rows = [...skeleton().element().querySelectorAll('.skeleton')];
		const widths = rows.map((row) => row.getBoundingClientRect().width);

		expect(rows).toHaveLength(3);
		expect(widths[0]).toBe(widths[1]);
		expect(widths[2]).toBeLessThan(widths[1]);
	});

	it('treats a count below one as one line', async () => {
		render(Skeleton, { lines: 0, 'data-testid': 'skeleton' });

		await expect.element(skeleton()).toHaveClass('skeleton');
	});
});

describe('skeleton attachment', () => {
	const content = () => page.getByTestId('content');

	it('adds no element around the content', async () => {
		render(SkeletonHarness, { loading: true });

		expect(content().element().parentElement).toHaveClass('card-footer');
	});

	it('paints the element and hides its text', async () => {
		render(SkeletonHarness, { loading: true });
		const style = getComputedStyle(content().element());

		expect(style.backgroundColor).not.toBe('rgba(0, 0, 0, 0)');
		expect(style.color).toBe('rgba(0, 0, 0, 0)');
		expect(style.pointerEvents).toBe('none');
	});

	it('is busy and cannot be focused or clicked while loading', async () => {
		render(SkeletonHarness, { loading: true });

		await expect.element(content()).toHaveAttribute('aria-busy', 'true');
		await expect.element(content()).toHaveAttribute('inert');
	});

	it('shows the element as is once loaded', async () => {
		render(SkeletonHarness, { loading: false });

		await expect.element(page.getByRole('button', { name: 'Save' })).toBeVisible();
		await expect.element(content()).not.toHaveAttribute('data-skeleton');
		await expect.element(content()).not.toHaveAttribute('inert');
	});
});

describe('Skeleton motion', () => {
	const setMotion = (value: 'reduce' | 'no-preference') =>
		cdp().send('Emulation.setEmulatedMedia', {
			features: [{ name: 'prefers-reduced-motion', value }]
		});

	afterEach(async () => {
		await cdp().send('Emulation.setEmulatedMedia', { features: [] });
	});

	it('pulses by default', async () => {
		await setMotion('no-preference');
		render(Skeleton, { 'data-testid': 'skeleton' });

		expect(getComputedStyle(skeleton().element()).animationName).not.toBe('none');
	});

	it('stays still when the user prefers reduced motion', async () => {
		await setMotion('reduce');
		render(Skeleton, { 'data-testid': 'skeleton' });

		expect(getComputedStyle(skeleton().element()).animationName).toBe('none');
	});
});
