import { page } from 'vitest/browser';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';

import '#lib/styles/index.css';
import { hasFaintLines } from '#lib/testing/themes';
import { MODES, THEMES, setMode, setTheme } from '#lib/styles/theming/theme';
import { contrast, token } from '#lib/testing/contrast';
import Skeleton from '#lib/primitives/skeleton/Skeleton.svelte';
import SkeletonHarness from '#lib/primitives/skeleton/tests/harness/Skeleton.test.svelte';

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

describe('skeleton attachment', () => {
	const rect = (id: string) => page.getByTestId(id).element().getBoundingClientRect();

	it.each(THEMES)(
		'does not shift any element when the content loads in the %s theme',
		async (theme) => {
			await setTheme(theme);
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
		}
	);

	it.each(THEMES)(
		'replaces every side of the element own border in the %s theme',
		async (theme) => {
			await setTheme(theme);
			render(SkeletonHarness, { loading: true });
			const style = getComputedStyle(page.getByTestId('second').element());

			await expect.poll(() => style.borderTopColor).toBe('rgba(0, 0, 0, 0)');
			await expect.poll(() => style.borderRightColor).toBe('rgba(0, 0, 0, 0)');
			await expect.poll(() => style.borderBottomColor).toBe('rgba(0, 0, 0, 0)');
			await expect.poll(() => style.borderLeftColor).toBe('rgba(0, 0, 0, 0)');
		}
	);

	it.each(THEMES)(
		'does not grow past the size of the element it covers in the %s theme',
		async (theme) => {
			await setTheme(theme);
			const screen = await render(SkeletonHarness, { loading: false });
			const real = page.getByTestId('content').element().getBoundingClientRect();

			await screen.rerender({ loading: true });
			const box = page.getByTestId('content').element().getBoundingClientRect();

			expect(box.width).toBe(real.width);
			expect(box.height).toBe(real.height);
		}
	);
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

			const fillMinimum = hasFaintLines(theme) ? 1.05 : 1.5;
			expect(width > 0 ? ring : fill).toBeGreaterThanOrEqual(width > 0 ? 3 : fillMinimum);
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

			const stripe = pattern.match(/color-mix\((?:[^()]|\([^()]*\))*\)/)![0];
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
