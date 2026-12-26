import { page, userEvent } from 'vitest/browser';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';

import '#lib/styles/index.css';
import Video from '#lib/primitives/video/video/Video.svelte';
import VideoCenterHarness from './harness/VideoPlayerCenter.test.svelte';
import VideoUnboundToggle from './harness/VideoUnboundToggle.test.svelte';
import VideoCustomHarness from './harness/VideoCustom.test.svelte';
import sampleClip from '#lib/primitives/video/testing/sample-clip.webm?url';

const video = () => page.getByTestId('video').element() as HTMLVideoElement;
const settingsButton = () => page.getByRole('button', { name: 'Settings' });
const dialog = () => page.getByRole('dialog', { name: 'Settings' });
const state = () => page.getByTestId('state').element().textContent;
const player = (props: Record<string, unknown> = {}) =>
	render(Video, {
		src: sampleClip,
		muted: true,
		showSettings: true,
		'aria-label': 'Demo',
		'data-testid': 'video',
		...props
	});

describe('Video settings menu', () => {
	it('sits between mute and fullscreen, and is closed at first', async () => {
		player();

		const names = ['Mute', 'Settings', 'Fullscreen'];
		const lefts = names.map(
			(name) => page.getByRole('button', { name }).element().getBoundingClientRect().left
		);
		expect(lefts[0]).toBeLessThan(lefts[1]);
		expect(lefts[1]).toBeLessThan(lefts[2]);

		await expect.element(settingsButton()).toHaveAttribute('aria-expanded', 'false');
		expect(page.getByRole('dialog').elements()).toHaveLength(0);
	});

	it('opens above the settings button and closes when the button is clicked again', async () => {
		player();

		await settingsButton().click();
		await expect.element(dialog()).toBeVisible();
		await expect.element(settingsButton()).toHaveAttribute('aria-expanded', 'true');
		const panel = dialog().element().getBoundingClientRect();
		const button = settingsButton().element().getBoundingClientRect();
		expect(panel.bottom).toBeLessThanOrEqual(button.top);

		await settingsButton().click();
		expect(page.getByRole('dialog').elements()).toHaveLength(0);
	});

	it('centres the panel on the button when there is room', async () => {
		render(VideoCenterHarness);
		const button = page.getByRole('button', { name: 'Settings' });

		await button.click();
		const panel = page.getByRole('dialog', { name: 'Settings' }).element().getBoundingClientRect();
		const target = button.element().getBoundingClientRect();
		expect(panel.left + panel.width / 2).toBeCloseTo(target.left + target.width / 2, 0);
	});

	it('keeps the panel inside the player when the button is near the edge', async () => {
		player();

		await settingsButton().click();
		const panel = dialog().element().getBoundingClientRect();
		const frame = page.getByRole('group', { name: 'Demo' }).element().getBoundingClientRect();
		expect(panel.left).toBeGreaterThanOrEqual(frame.left);
		expect(panel.right).toBeLessThanOrEqual(frame.right);
		expect(frame.right - panel.right).toBeGreaterThan(0);
	});

	it('leaves the settings button out unless asked for', async () => {
		player({ showSettings: undefined });

		expect(page.getByRole('button', { name: 'Settings' }).elements()).toHaveLength(0);
	});

	it('hides the settings button on request', async () => {
		player({ showSettings: false });

		expect(page.getByRole('button', { name: 'Settings' }).elements()).toHaveLength(0);
	});

	it('opens the playback speed page with a slider and labelled marks, and goes back', async () => {
		player();
		await settingsButton().click();

		await page.getByRole('button', { name: /Playback speed/ }).click();
		const speed = page.getByRole('slider', { name: 'Speed' });
		await expect.element(speed).toBeVisible();
		const marks = [...dialog().element().querySelectorAll('.mark')].map((mark) =>
			mark.textContent?.trim()
		);
		expect(marks).toEqual(['0.5×', '0.75×', '1×', '1.25×', '1.5×', '2×']);

		await speed.fill('4');
		expect(video().playbackRate).toBeCloseTo(1.5);
		await expect.element(speed).toHaveAttribute('aria-valuetext', '1.5×');

		await page.getByRole('button', { name: 'Playback speed, back' }).click();
		await expect.element(page.getByRole('button', { name: /Playback speed/ })).toBeVisible();
		expect(page.getByRole('slider', { name: 'Speed' }).elements()).toHaveLength(0);
	});

	it('shows the current speed on its line', async () => {
		player({ playbackRate: 1.5 });
		await settingsButton().click();

		const line = page.getByRole('button', { name: /Playback speed/ });
		await expect.poll(() => line.element().textContent).toContain('1.5×');
	});

	it('snaps the speed slider to the speeds it is given, and nothing in between', async () => {
		player({ speeds: [1, 2, 4] });
		await settingsButton().click();
		await page.getByRole('button', { name: /Playback speed/ }).click();

		const speed = page.getByRole('slider', { name: 'Speed' });
		const input = speed.element() as HTMLInputElement;
		expect(input.min).toBe('0');
		expect(input.max).toBe('2');
		expect(input.step).toBe('1');

		await speed.fill('2');
		expect(video().playbackRate).toBe(4);
		await expect.element(speed).toHaveAttribute('aria-valuetext', '4×');

		await speed.fill('1');
		expect(video().playbackRate).toBe(2);
	});

	it('places the marks evenly under the track', async () => {
		player();
		await settingsButton().click();
		await page.getByRole('button', { name: /Playback speed/ }).click();

		const centers = [...dialog().element().querySelectorAll('.mark')].map((mark) => {
			const box = mark.getBoundingClientRect();
			return box.left + box.width / 2;
		});
		const gaps = centers.slice(1).map((center, index) => center - centers[index]);
		for (const gap of gaps) expect(gap).toBeCloseTo(gaps[0], 0);
	});

	it('goes back, then closes with Escape and returns focus to the button', async () => {
		player();
		await settingsButton().click();
		await page.getByRole('button', { name: /Playback speed/ }).click();

		await userEvent.keyboard('{Escape}');
		await expect.element(page.getByRole('button', { name: /Playback speed/ })).toBeVisible();
		await expect.element(page.getByRole('button', { name: /Playback speed/ })).toHaveFocus();

		await userEvent.keyboard('{Escape}');
		expect(page.getByRole('dialog').elements()).toHaveLength(0);
		await expect.element(settingsButton()).toHaveFocus();
	});

	it('moves between lines with the arrow keys and opens a page with the right arrow', async () => {
		render(VideoCustomHarness);
		await settingsButton().click();

		await expect.element(page.getByRole('switch', { name: 'Loop' })).not.toHaveFocus();
		(page.getByRole('button', { name: /Playback speed/ }).element() as HTMLElement).focus();
		await userEvent.keyboard('{ArrowDown}');
		await expect.element(page.getByRole('switch', { name: 'Loop' })).toHaveFocus();

		await userEvent.keyboard('{ArrowUp}');
		await expect.element(page.getByRole('button', { name: /Playback speed/ })).toHaveFocus();

		await userEvent.keyboard('{ArrowRight}');
		await expect.element(page.getByRole('slider', { name: 'Speed' })).toBeVisible();
		await userEvent.keyboard('{ArrowLeft}');
		await expect.element(page.getByRole('button', { name: /Playback speed/ })).toBeVisible();
	});

	it('closes when the picture is clicked, without toggling playback', async () => {
		player();
		await settingsButton().click();

		await page.getByTestId('video').click();
		expect(page.getByRole('dialog').elements()).toHaveLength(0);
		expect(video().paused).toBe(true);

		await page.getByTestId('video').click();
		await expect.poll(() => video().paused).toBe(false);
	});

	it('does not toggle playback with Space inside the menu', async () => {
		player();
		await settingsButton().click();
		(dialog().element() as HTMLElement).focus();

		await userEvent.keyboard(' ');
		expect(video().paused).toBe(true);
	});

	it('keeps the controls visible while the menu is open during playback', async () => {
		player();
		const controls = page.getByRole('button', { name: 'Play' }).element().closest('.controls')!;
		await page.getByRole('button', { name: 'Play' }).click();
		await settingsButton().click();

		await userEvent.hover(document.body);
		await new Promise((resolve) => setTimeout(resolve, 400));
		expect(getComputedStyle(controls).opacity).toBe('1');
	});
});

describe('Video extension points', () => {
	it('adds a custom button to the bar, styled like the built-in ones', async () => {
		render(VideoCustomHarness);
		const rewind = page.getByRole('button', { name: 'Rewind' });

		await expect.element(rewind).toBeVisible();
		const icon = rewind.element().querySelector('svg')!.getBoundingClientRect();
		const mute = page.getByRole('button', { name: 'Mute' }).element().querySelector('svg')!;
		expect(icon.width).toBe(mute.getBoundingClientRect().width);

		await rewind.click();
		expect(state()).toContain('|1');
	});

	it('adds a toggle, an action and a sub-menu to the settings menu', async () => {
		render(VideoCustomHarness);
		await settingsButton().click();

		await page.getByRole('switch', { name: 'Loop' }).click();
		await expect
			.element(page.getByRole('switch', { name: 'Loop' }))
			.toHaveAttribute('aria-checked', 'true');
		expect(video().loop).toBe(true);

		await page.getByRole('button', { name: /Report/ }).click();
		await expect.element(dialog()).toBeVisible();
		expect(state()).toBe('true|1|720p|0');

		await page.getByRole('button', { name: /Quality/ }).click();
		await expect
			.element(page.getByRole('radio', { name: '720p' }))
			.toHaveAttribute('aria-checked', 'true');
		await page.getByRole('radio', { name: '1080p' }).click();
		expect(state()).toBe('true|1|1080p|0');
	});

	it('keeps the menu open after an action that asks to', async () => {
		render(VideoCustomHarness);
		await settingsButton().click();
		await page.getByRole('button', { name: /Report/ }).click();
		await expect.element(dialog()).toBeVisible();
	});

	it('gives the settings entries the video and the player', async () => {
		render(VideoCustomHarness);
		await settingsButton().click();

		await expect.element(page.getByRole('button', { name: 'Paused ready' })).toBeVisible();
	});

	it('starts an unbound toggle off and flips it on its own', async () => {
		render(VideoUnboundToggle);
		await settingsButton().click();
		const loop = page.getByRole('switch', { name: 'Loop' });

		await expect.element(loop).toHaveAttribute('aria-checked', 'false');
		await loop.click();
		await expect.element(loop).toHaveAttribute('aria-checked', 'true');
	});
});
