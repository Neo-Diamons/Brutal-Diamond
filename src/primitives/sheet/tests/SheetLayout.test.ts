import { cdp, page, userEvent } from 'vitest/browser';
import { afterEach, describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import '#lib/styles/index.css';
import Harness from './harness/Sheet.test.svelte';
import { state, panel } from './helpers';

describe('Sheet placement and size', () => {
	it('covers the viewport when fixed', async () => {
		render(Harness, { open: true, fixed: true });

		expect(getComputedStyle(panel().parentElement!).position).toBe('fixed');
	});

	it('covers its positioned ancestor when not fixed', async () => {
		render(Harness, { open: true, fixed: false });
		const frame = page.getByTestId('frame').element().getBoundingClientRect();

		expect(getComputedStyle(panel().parentElement!).position).toBe('absolute');
		await expect
			.poll(() => Math.round(panel().getBoundingClientRect().bottom))
			.toBe(Math.round(frame.bottom));
	});

	it('clips the closed panel instead of overflowing its container', async () => {
		render(Harness, { fixed: false });

		expect(getComputedStyle(panel().parentElement!).overflow).toBe('clip');
	});

	it('caps its height and scrolls long content', async () => {
		render(Harness, { open: true, tall: true });

		await expect
			.poll(() => panel().getBoundingClientRect().height)
			.toBeLessThanOrEqual(window.innerHeight * 0.8 + 1);
		expect(panel().scrollHeight).toBeGreaterThan(panel().clientHeight);
		expect(getComputedStyle(panel()).overflowY).toBe('auto');
	});

	it('takes its maximum height from --sheet-max-height', async () => {
		render(Harness, { open: true, tall: true, style: '--sheet-max-height: 50%' });

		await expect
			.poll(() => panel().getBoundingClientRect().height)
			.toBeLessThanOrEqual(window.innerHeight * 0.5 + 1);
	});

	it('takes its height from --sheet-height', async () => {
		render(Harness, { open: true, style: '--sheet-height: 100%; --sheet-max-height: 100%' });

		await expect
			.poll(() => Math.round(panel().getBoundingClientRect().height))
			.toBe(window.innerHeight);
	});

	it('fills the whole height when full', async () => {
		render(Harness, { open: true, full: true });

		await expect
			.poll(() => Math.round(panel().getBoundingClientRect().height))
			.toBe(window.innerHeight);
	});

	it('scrolls long content inside a full sheet', async () => {
		render(Harness, { open: true, full: true, tall: true });

		await expect
			.poll(() => Math.round(panel().getBoundingClientRect().height))
			.toBe(window.innerHeight);
		expect(panel().scrollHeight).toBeGreaterThan(panel().clientHeight);
	});

	it('still closes with Escape when full', async () => {
		render(Harness, { open: true, full: true });

		await userEvent.keyboard('{Escape}');

		await expect.element(state()).toHaveTextContent('false');
	});

	it('sits above the page', async () => {
		render(Harness, { open: true });

		expect(Number(getComputedStyle(panel().parentElement!).zIndex)).toBeGreaterThanOrEqual(30);
	});
});

describe('Sheet reduced motion', () => {
	afterEach(async () => {
		await cdp().send('Emulation.setEmulatedMedia', { features: [] });
	});

	it('shortens the slide when the user prefers reduced motion', async () => {
		await cdp().send('Emulation.setEmulatedMedia', {
			features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }]
		});
		render(Harness);
		const normal = parseFloat(getComputedStyle(panel()).transitionDuration);

		await cdp().send('Emulation.setEmulatedMedia', {
			features: [{ name: 'prefers-reduced-motion', value: 'reduce' }]
		});

		const reduced = parseFloat(getComputedStyle(panel()).transitionDuration);
		expect(normal).toBeGreaterThan(reduced);
		expect(reduced).toBeLessThanOrEqual(0.01);
	});
});
