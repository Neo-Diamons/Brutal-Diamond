import { page, userEvent } from 'vitest/browser';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';

import '#lib/styles/index.css';
import VideoPlayerHarness from './harness/VideoPlayer.test.svelte';

const video = () => page.getByTestId('video').element() as HTMLVideoElement;
const state = () => page.getByTestId('state').element().textContent;

describe('VideoPlayer parts', () => {
	it('work in a layout of your own, with no overlay around the picture', async () => {
		render(VideoPlayerHarness);

		const root = page.getByTestId('root').element();
		const bar = root.querySelector('.bar')!.getBoundingClientRect();
		const screen = video().getBoundingClientRect();
		expect(bar.top).toBeGreaterThanOrEqual(screen.bottom);
		expect(getComputedStyle(root).backgroundColor).toBe('rgba(0, 0, 0, 0)');
		expect(getComputedStyle(root).position).toBe('static');
	});

	it('play, pause and replay from the standalone button', async () => {
		render(VideoPlayerHarness);

		await page.getByRole('button', { name: 'Play' }).click();
		await expect.poll(() => video().paused).toBe(false);
		await expect.poll(state).toContain('false|');

		await page.getByRole('button', { name: 'Play' }).click();
		await expect.poll(() => video().paused).toBe(true);
	});

	it('draw the sliders in the colour of their surroundings, so the thumb and track show', async () => {
		render(VideoPlayerHarness);

		const bar = page.getByTestId('root').element().querySelector('.bar')!;
		const barColor = getComputedStyle(bar).color;
		for (const name of ['Seek', 'Volume']) {
			const range = page.getByRole('slider', { name }).element();
			expect(getComputedStyle(range).color).toBe(barColor);
		}
	});

	it('inherit the colour of their surroundings instead of the overlay colour', async () => {
		render(VideoPlayerHarness);

		const play = page.getByRole('button', { name: 'Play' }).element();
		expect(getComputedStyle(play).color).toBe('rgb(102, 51, 153)');
	});

	it('share one player: mute, speed and seek follow the same state', async () => {
		render(VideoPlayerHarness);

		await page.getByRole('button', { name: 'Mute' }).click();
		expect(video().muted).toBe(true);
		await expect.poll(state).toContain('|true|');

		const seek = page.getByRole('slider', { name: 'Seek' });
		await expect.element(seek).toBeEnabled();
		await seek.fill('2');
		await expect.poll(() => video().currentTime).toBeCloseTo(2, 0);
	});

	it('bind the speed chosen in the settings menu back to the parent', async () => {
		render(VideoPlayerHarness);

		await page.getByRole('button', { name: 'Settings' }).click();
		await page.getByRole('button', { name: /Playback speed/ }).click();
		await page.getByRole('slider', { name: 'Speed' }).fill('4');

		expect(video().playbackRate).toBeCloseTo(1.5);
		await expect.poll(state).toContain('|1.5|');
	});

	it('open the settings menu above the button, in any layout', async () => {
		render(VideoPlayerHarness);

		await page.getByRole('button', { name: 'Settings' }).click();
		const panel = page.getByRole('dialog', { name: 'Settings' }).element().getBoundingClientRect();
		const button = page.getByRole('button', { name: 'Settings' }).element().getBoundingClientRect();
		expect(panel.bottom).toBeLessThanOrEqual(button.top);
	});

	it('take custom controls that read and drive the player state', async () => {
		render(VideoPlayerHarness);
		const seek = page.getByRole('slider', { name: 'Seek' });
		await expect.element(seek).toBeEnabled();

		await page.getByRole('button', { name: 'Skip 1 second' }).click();
		await expect.poll(() => video().currentTime).toBeCloseTo(1, 0);
		await expect.poll(state).toContain('|1|');
	});

	it('flash and toggle from the picture, and from Space inside the root', async () => {
		render(VideoPlayerHarness);

		await page.getByTestId('video').click();
		await expect.poll(() => video().paused).toBe(false);
		expect(page.getByTestId('root').element().querySelector('.feedback')).not.toBeNull();

		await userEvent.keyboard(' ');
		await expect.poll(() => video().paused).toBe(true);
	});

	it('toggle an entry added to the settings menu', async () => {
		render(VideoPlayerHarness);

		await page.getByRole('button', { name: 'Settings' }).click();
		await page.getByRole('switch', { name: 'Loop' }).click();

		expect(video().loop).toBe(true);
	});
});
