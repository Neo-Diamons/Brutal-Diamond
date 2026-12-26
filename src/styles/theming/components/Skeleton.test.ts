import { cdp, page } from 'vitest/browser';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';

import '#lib/styles/index.css';
import '#lib/styles/theming/themes/neo-brutalism/index.css';
import '#lib/styles/theming/themes/outline/index.css';
import '#lib/styles/theming/modes/dark.css';
import { MODES, THEMES, setMode, setTheme } from '#lib/styles/theming/theme';
import { contrast, token } from '#lib/testing/contrast';
import Skeleton from '#lib/primitives/skeleton/Skeleton.svelte';
import SkeletonHarness from '#lib/primitives/skeleton/SkeletonHarness.test.svelte';

const skeleton = () => page.getByTestId('skeleton');

function borderWidth(): number {
	const probe = document.createElement('i');
	probe.style.width = 'var(--skeleton-border-width)';
	document.body.append(probe);
	const width = parseFloat(getComputedStyle(probe).width);
	probe.remove();
	return width;
}

afterEach(() => {
	delete document.documentElement.dataset.theme;
	delete document.documentElement.dataset.mode;
});

describe('Skeleton', () => {
	it('draws a real border around a circle, not straight edges', async () => {
		await setTheme('neo-brutalism');
		render(Skeleton, { shape: 'circle', 'data-testid': 'skeleton' });
		const style = getComputedStyle(skeleton().element());
		const box = skeleton().element().getBoundingClientRect();

		expect(parseFloat(style.borderTopWidth)).toBeGreaterThan(0);
		expect(style.borderTopStyle).toBe('solid');
		expect(box.width).toBe(box.height);
		expect(style.backgroundImage.match(/linear-gradient/g)).toHaveLength(1);
	});
});

describe('skeleton attachment', () => {
	const content = () => page.getByTestId('content');
	const rect = (id: string) => page.getByTestId(id).element().getBoundingClientRect();

	it('does not shift any element when the content loads', async () => {
		await setTheme('neo-brutalism');
		const screen = await render(SkeletonHarness, { loading: true });
		const ids = ['title', 'text', 'content'];
		const before = ids.map(rect);

		await screen.rerender({ loading: false });
		const after = ids.map(rect);

		for (const [index, box] of after.entries()) {
			expect(box.width).toBe(before[index].width);
			expect(box.height).toBe(before[index].height);
			expect(box.top).toBe(before[index].top);
			expect(box.left).toBe(before[index].left);
		}
	});

	it('replaces every side of the element own border', async () => {
		await setTheme('neo-brutalism');
		render(SkeletonHarness, { loading: true });
		const style = getComputedStyle(page.getByTestId('second').element());

		expect(style.borderTopColor).toBe('rgba(0, 0, 0, 0)');
		expect(style.borderRightColor).toBe('rgba(0, 0, 0, 0)');
		expect(style.borderBottomColor).toBe('rgba(0, 0, 0, 0)');
		expect(style.borderLeftColor).toBe('rgba(0, 0, 0, 0)');
	});

	it('draws its border inside the element box, never outside', async () => {
		await setTheme('neo-brutalism');
		render(SkeletonHarness, { loading: true });
		const style = getComputedStyle(content().element());

		expect(style.outlineColor).toBe('rgba(0, 0, 0, 0)');
		expect(style.backgroundImage.match(/linear-gradient/g)).toHaveLength(5);
		expect(style.backgroundClip).toBe('border-box');
		expect(style.backgroundOrigin).toBe('border-box');
	});

	it('does not grow past the size of the element it covers', async () => {
		await setTheme('neo-brutalism');
		const screen = await render(SkeletonHarness, { loading: false });
		const real = page.getByTestId('content').element().getBoundingClientRect();

		await screen.rerender({ loading: true });
		const box = page.getByTestId('content').element().getBoundingClientRect();

		expect(box.width).toBe(real.width);
		expect(box.height).toBe(real.height);
	});

	it('keeps the own shadow of an element that has one', async () => {
		await setTheme('neo-brutalism');
		const screen = await render(SkeletonHarness, { loading: false });
		const own = getComputedStyle(content().element()).boxShadow;

		await screen.rerender({ loading: true });

		expect(own).not.toBe('none');
		expect(getComputedStyle(content().element()).boxShadow).toBe(own);
	});

	it('gives a shadow to an element that has none', async () => {
		await setTheme('neo-brutalism');
		render(SkeletonHarness, { loading: true });

		expect(getComputedStyle(page.getByTestId('text').element()).boxShadow).not.toBe('none');
	});
});

describe('Skeleton in the neo-brutalism theme', () => {
	it('moves its stripes instead of flashing', async () => {
		await cdp().send('Emulation.setEmulatedMedia', {
			features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }]
		});
		await setTheme('neo-brutalism');
		render(Skeleton, { 'data-testid': 'skeleton' });
		const style = getComputedStyle(skeleton().element());

		expect(style.animationName).toBe('skeleton-slide');
		expect(style.backgroundImage).toContain('gradient');

		const before = style.backgroundPositionX;
		await new Promise((resolve) => setTimeout(resolve, 300));
		expect(getComputedStyle(skeleton().element()).backgroundPositionX).not.toBe(before);
		await cdp().send('Emulation.setEmulatedMedia', { features: [] });
	});
});

describe.each(THEMES)('Skeleton in the %s theme', (theme) => {
	describe.each(MODES)('and the %s mode', (mode) => {
		beforeEach(async () => {
			await setTheme(theme);
			await setMode(mode);
		});

		it('is visible against the surface through its border or its fill', async () => {
			render(Skeleton, { shape: 'rect', 'data-testid': 'skeleton' });
			const style = getComputedStyle(skeleton().element());
			const surface = token('--bg-main');
			const width = borderWidth();
			const fill = contrast(style.backgroundColor, surface);
			const ring = contrast(token('--color-line'), surface);

			expect(width > 0 ? ring : fill).toBeGreaterThanOrEqual(width > 0 ? 3 : 1.5);
		});

		it('keeps its stripes distinguishable from its fill', async () => {
			render(Skeleton, { shape: 'rect', 'data-testid': 'skeleton' });
			const style = getComputedStyle(skeleton().element());
			const pattern = getComputedStyle(document.documentElement).getPropertyValue(
				'--skeleton-pattern'
			);
			if (!pattern.includes('gradient')) {
				expect(pattern.trim()).toBe('none');
				return;
			}

			const stripe = pattern.match(/color-mix\([^)]*\)/)![0];
			const probe = document.createElement('i');
			probe.style.color = stripe;
			document.body.append(probe);
			const stripeColor = getComputedStyle(probe).color;
			probe.remove();

			expect(contrast(stripeColor, style.backgroundColor)).toBeGreaterThanOrEqual(1.3);
		});

		it('keeps its border visible against its fill', async () => {
			render(Skeleton, { shape: 'rect', 'data-testid': 'skeleton' });
			const style = getComputedStyle(skeleton().element());
			if (borderWidth() === 0) {
				expect(borderWidth()).toBe(0);
				return;
			}

			expect(contrast(token('--color-line'), style.backgroundColor)).toBeGreaterThanOrEqual(3);
		});
	});
});
