import { cdp, page } from 'vitest/browser';
import { describe, expect } from 'vitest';
import { render } from 'vitest-browser-svelte';

import '#lib/styles/index.css';
import { readToken, traitTests } from '#lib/testing/themes';
import Skeleton from '#lib/primitives/skeleton/Skeleton.svelte';
import SkeletonHarness from '#lib/primitives/skeleton/tests/harness/Skeleton.test.svelte';

const skeleton = () => page.getByTestId('skeleton');
const content = () => page.getByTestId('content');

describe('a theme with a striped skeleton', () => {
	const itTrait = traitTests(() => readToken('--skeleton-pattern').includes('gradient'));

	itTrait('draws a real border around a circle', async () => {
		render(Skeleton, { shape: 'circle', 'data-testid': 'skeleton' });
		const style = getComputedStyle(skeleton().element());
		const box = skeleton().element().getBoundingClientRect();

		expect(parseFloat(style.borderTopWidth)).toBeGreaterThan(0);
		expect(style.borderTopStyle).toBe('solid');
		expect(box.width).toBe(box.height);
		expect(style.backgroundImage.match(/linear-gradient/g)).toHaveLength(1);
	});

	itTrait('draws the loading border inside the element box', async () => {
		render(SkeletonHarness, { loading: true });
		const style = getComputedStyle(content().element());

		expect(style.outlineColor).toBe('rgba(0, 0, 0, 0)');
		expect(style.backgroundImage.match(/linear-gradient/g)).toHaveLength(5);
		expect(style.backgroundClip).toBe('border-box');
		expect(style.backgroundOrigin).toBe('border-box');
	});

	itTrait('moves its stripes instead of flashing', async () => {
		await cdp().send('Emulation.setEmulatedMedia', {
			features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }]
		});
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
