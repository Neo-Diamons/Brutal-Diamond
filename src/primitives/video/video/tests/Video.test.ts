import { page, userEvent } from 'vitest/browser';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';

import '#lib/styles/index.css';
import Video from '#lib/primitives/video/video/Video.svelte';
import VideoNarrowHarness from './harness/VideoNarrow.test.svelte';
import sampleClip from '#lib/primitives/video/testing/sample-clip.webm?url';

const video = () => page.getByTestId('video').element() as HTMLVideoElement;
const player = (props: Record<string, unknown> = {}) =>
	render(Video, {
		src: sampleClip,
		muted: true,
		'aria-label': 'Demo',
		'data-testid': 'video',
		...props
	});

describe('Video', () => {
	it('is a named group with the control bar', async () => {
		player();

		await expect.element(page.getByRole('group', { name: 'Demo' })).toBeVisible();
		await expect.element(page.getByRole('button', { name: 'Play' })).toBeVisible();
		await expect.element(page.getByRole('slider', { name: 'Seek' })).toBeVisible();
		await expect.element(page.getByRole('button', { name: 'Mute' })).toBeVisible();
		await expect.element(page.getByRole('slider', { name: 'Volume' })).toBeInTheDocument();
	});

	it('draws each control icon at the button icon size', async () => {
		player();

		for (const name of ['Play', 'Mute']) {
			const icon = page.getByRole('button', { name }).element().querySelector('svg')!;
			const box = icon.getBoundingClientRect();
			const button = icon.parentElement!.getBoundingClientRect();
			expect(box.width).toBeGreaterThan(10);
			expect(box.width).toBeLessThan(button.width);
			expect(box.width).toBe(box.height);
		}
	});

	it('expands the volume slider to the left of mute without moving mute', async () => {
		player();
		const mute = page.getByRole('button', { name: 'Mute' });
		const volume = page.getByRole('slider', { name: 'Volume' }).element().parentElement!;

		expect(volume.getBoundingClientRect().width).toBe(0);
		const before = mute.element().getBoundingClientRect().left;

		await mute.hover();
		await expect.poll(() => volume.getBoundingClientRect().width).toBeGreaterThan(40);
		expect(volume.getBoundingClientRect().right).toBeLessThanOrEqual(before + 1);
		expect(mute.element().getBoundingClientRect().left).toBe(before);
	});

	it('opens an upright volume slider above mute when the row has no room for it', async () => {
		render(VideoNarrowHarness, { width: '320px' });
		const mute = page.getByRole('button', { name: 'Mute' });
		const volume = page.getByRole('slider', { name: 'Volume' });

		await mute.hover();
		await expect.poll(() => volume.element().getBoundingClientRect().height).toBeGreaterThan(40);

		const slider = volume.element().getBoundingClientRect();
		const button = mute.element().getBoundingClientRect();
		expect(slider.bottom).toBeLessThanOrEqual(button.top);
		expect(slider.height).toBeGreaterThan(slider.width);
		expect(
			Math.abs(slider.left + slider.width / 2 - (button.left + button.width / 2))
		).toBeLessThan(2);
	});

	it('puts the lowest volume at the bottom of the upright slider and the highest at the top', async () => {
		render(VideoNarrowHarness, { width: '320px' });
		const volume = page.getByRole('slider', { name: 'Volume' });

		await page.getByRole('button', { name: 'Mute' }).hover();
		await expect.poll(() => volume.element().getBoundingClientRect().height).toBeGreaterThan(40);
		const box = volume.element().getBoundingClientRect();

		await volume.hover();
		await volume.click({ position: { x: box.width / 2, y: 3 } });
		const top = Number((volume.element() as HTMLInputElement).value);

		await volume.click({ position: { x: box.width / 2, y: box.height - 3 } });
		const bottom = Number((volume.element() as HTMLInputElement).value);

		expect(top).toBeGreaterThan(0.85);
		expect(bottom).toBeLessThan(0.15);
	});

	it('keeps the upright volume slider reachable from mute, and closes it on leaving', async () => {
		render(VideoNarrowHarness, { width: '320px' });
		const mute = page.getByRole('button', { name: 'Mute' });
		const volume = page.getByRole('slider', { name: 'Volume' });
		const height = () => volume.element().getBoundingClientRect().height;

		await mute.hover();
		await expect.poll(height).toBeGreaterThan(40);
		await volume.hover();
		await new Promise((resolve) => setTimeout(resolve, 300));
		expect(height()).toBeGreaterThan(40);

		await userEvent.hover(document.body);
		await expect
			.poll(() => getComputedStyle(volume.element().closest('.volume')!).opacity)
			.toBe('0');
	});

	it('keeps the volume slider open while the pointer moves onto it, aligned with mute', async () => {
		player();
		const volume = page.getByRole('slider', { name: 'Volume' });

		await page.getByRole('button', { name: 'Mute' }).hover();
		await expect.poll(() => volume.element().getBoundingClientRect().width).toBeGreaterThan(40);

		await volume.hover();
		await new Promise((resolve) => setTimeout(resolve, 300));
		const slider = volume.element().getBoundingClientRect();
		expect(slider.width).toBeGreaterThan(40);

		const mute = page.getByRole('button', { name: 'Mute' }).element().getBoundingClientRect();
		const sliderCenter = slider.top + slider.height / 2;
		const muteCenter = mute.top + mute.height / 2;
		expect(Math.abs(sliderCenter - muteCenter)).toBeLessThan(2);
	});

	it('shows the remaining time when the time is clicked, and back', async () => {
		player();
		const time = page.getByRole('button', { name: /remaining time/ });
		const text = () => time.element().textContent!.trim();

		await expect.element(time).toHaveAttribute('aria-pressed', 'false');
		await expect.poll(text).toBe('0:00 / 0:04');

		await time.click();
		await expect.element(time).toHaveAttribute('aria-pressed', 'true');
		expect(text()).toBe('-0:04 / 0:04');

		await time.click();
		expect(text()).toBe('0:00 / 0:04');
	});

	it('highlights mute and its slider together on hover, like the other controls', async () => {
		player();
		const sound = page.getByRole('button', { name: 'Mute' }).element().closest('.sound')!;
		const backgroundOf = (element: Element) => getComputedStyle(element).backgroundColor;
		const idle = backgroundOf(sound);

		await page.getByRole('button', { name: 'Mute' }).hover();
		await page.getByRole('slider', { name: 'Volume' }).hover();
		await expect.poll(() => backgroundOf(sound)).not.toBe(idle);
		const group = backgroundOf(sound);

		await page.getByRole('button', { name: 'Play' }).hover();
		const play = backgroundOf(page.getByRole('button', { name: 'Play' }).element());
		expect(play).toBe(group);

		await page.getByRole('button', { name: /remaining time/ }).hover();
		expect(backgroundOf(page.getByRole('button', { name: /remaining time/ }).element())).toBe(
			group
		);
	});

	it('closes the volume slider once the pointer leaves, even after clicking mute', async () => {
		player();
		const volume = page.getByRole('slider', { name: 'Volume' }).element().parentElement!;

		await page.getByRole('button', { name: 'Mute' }).click();
		await expect.poll(() => volume.getBoundingClientRect().width).toBeGreaterThan(40);

		await userEvent.hover(document.body);
		await expect.poll(() => volume.getBoundingClientRect().width).toBe(0);
	});

	it('shows a volume icon matching the level', async () => {
		player({ muted: false });
		const mute = page.getByRole('button', { name: 'Mute' });
		const volume = page.getByRole('slider', { name: 'Volume' });

		await expect.element(mute).toHaveAttribute('data-volume', 'high');
		expect(mute.element().querySelectorAll('path')).toHaveLength(3);

		await mute.hover();
		await volume.fill('0.3');
		await expect.element(mute).toHaveAttribute('data-volume', 'low');
		expect(mute.element().querySelectorAll('path')).toHaveLength(2);

		await volume.fill('0');
		await expect.element(mute).toHaveAttribute('data-volume', 'muted');

		await volume.fill('0.8');
		await mute.click();
		await expect.element(mute).toHaveAttribute('data-volume', 'muted');
	});

	it('drops the volume slider to 0 while muted, and restores it after', async () => {
		player({ muted: false });
		const mute = page.getByRole('button', { name: 'Mute' });
		const volume = page.getByRole('slider', { name: 'Volume' });

		await mute.hover();
		await volume.fill('0.6');
		await mute.click();
		await expect.element(volume).toHaveValue('0');
		expect(video().muted).toBe(true);

		await mute.click();
		await expect.element(volume).toHaveValue('0.6');
		expect(video().muted).toBe(false);
	});

	it('unmutes when the slider is moved while muted', async () => {
		player({ muted: true });
		const volume = page.getByRole('slider', { name: 'Volume' });

		await page.getByRole('button', { name: 'Mute' }).hover();
		await volume.fill('0.4');
		expect(video().muted).toBe(false);
		expect(video().volume).toBeCloseTo(0.4);
	});

	it('restores a volume when unmuting from 0', async () => {
		player({ muted: false });
		const mute = page.getByRole('button', { name: 'Mute' });

		await mute.hover();
		await page.getByRole('slider', { name: 'Volume' }).fill('0');
		await mute.click();
		expect(video().muted).toBe(false);
		expect(video().volume).toBeGreaterThan(0);
	});

	it('opens the volume slider for keyboard focus', async () => {
		player();
		const volume = page.getByRole('slider', { name: 'Volume' }).element().parentElement!;

		await userEvent.hover(document.body);
		await userEvent.keyboard('{Tab}{Tab}{Tab}');
		await expect.poll(() => volume.getBoundingClientRect().width).toBeGreaterThan(40);
	});

	it('fades the controls out while playing, and back in on hover', async () => {
		player();
		const controls = page.getByRole('button', { name: 'Play' }).element().closest('.controls')!;

		expect(getComputedStyle(controls).opacity).toBe('1');
		await page.getByRole('button', { name: 'Play' }).click();
		await expect.poll(() => video().paused).toBe(false);

		await userEvent.hover(document.body);
		await expect.poll(() => getComputedStyle(controls).opacity).toBe('0');

		await page.getByRole('group', { name: 'Demo' }).hover();
		await expect.poll(() => getComputedStyle(controls).opacity).toBe('1');
	});

	it('turns the play button into a replay button when the video ends, and restarts it', async () => {
		player();
		const seek = page.getByRole('slider', { name: 'Seek' });
		await expect.element(seek).toBeEnabled();

		video().currentTime = video().duration - 0.3;
		await page.getByRole('button', { name: 'Play' }).click();
		await expect.element(page.getByRole('button', { name: 'Replay' })).toBeVisible();
		expect(video().ended).toBe(true);

		await page.getByRole('button', { name: 'Replay' }).click();
		await expect.poll(() => video().ended).toBe(false);
		expect(video().currentTime).toBeLessThan(video().duration - 0.5);
		await expect.element(page.getByRole('button', { name: 'Play' })).toBeVisible();
	});

	it('toggles playback with Space after the picture is clicked', async () => {
		player();

		await page.getByTestId('video').click();
		await expect.poll(() => video().paused).toBe(false);
		await userEvent.keyboard(' ');
		await expect.poll(() => video().paused).toBe(true);
	});

	it('toggles playback with Space from the seek bar', async () => {
		player();

		const seek = page.getByRole('slider', { name: 'Seek' });
		await expect.element(seek).toBeEnabled();
		seek.element().focus();
		await userEvent.keyboard(' ');
		await expect.poll(() => video().paused).toBe(false);
	});

	it('leaves Space to the focused button', async () => {
		player({ showControls: true });

		page.getByRole('button', { name: 'Mute' }).element().focus();
		await userEvent.keyboard(' ');
		expect(video().paused).toBe(true);
		expect(video().muted).toBe(false);
	});

	it('keeps the play button above the seek bar', async () => {
		player();

		const play = page.getByRole('button', { name: 'Play' }).element().getBoundingClientRect();
		const seek = page.getByRole('slider', { name: 'Seek' }).element().getBoundingClientRect();
		const gap = seek.top - play.bottom;
		expect(gap).toBeGreaterThanOrEqual(0);
		expect(gap).toBeLessThan(4);
	});

	it('stays dark with light controls, in light and dark mode', async () => {
		for (const mode of ['light', 'dark']) {
			document.documentElement.dataset.mode = mode;
			const { unmount } = await player();

			const frame = page.getByRole('group', { name: 'Demo' }).element();
			const play = page.getByRole('button', { name: 'Play' }).element();
			expect(getComputedStyle(frame).backgroundColor).toBe('oklch(0 0 0)');
			expect(getComputedStyle(play).color).toBe('oklch(1 0 0)');
			unmount();
		}
		delete document.documentElement.dataset.mode;
	});

	it('keeps the seek bar inside the video, with equal space on both sides', async () => {
		player();

		const frame = page.getByRole('group', { name: 'Demo' }).element().getBoundingClientRect();
		const seek = page.getByRole('slider', { name: 'Seek' }).element().getBoundingClientRect();
		const left = seek.left - frame.left;
		const right = frame.right - seek.right;
		expect(left).toBeGreaterThan(0);
		expect(right).toBeGreaterThan(0);
		expect(Math.abs(left - right)).toBeLessThan(2);
	});

	it('flashes a play then a pause icon when the picture is clicked', async () => {
		player();
		const flash = () =>
			page.getByRole('group', { name: 'Demo' }).element().querySelector('.feedback');

		expect(flash()).toBeNull();

		await page.getByTestId('video').click();
		expect(flash()?.getAttribute('data-kind')).toBe('play');

		await page.getByTestId('video').click();
		expect(flash()?.getAttribute('data-kind')).toBe('pause');
	});

	it('flashes the icon for Space, and not for the play button', async () => {
		player();
		const flash = () =>
			page.getByRole('group', { name: 'Demo' }).element().querySelector('.feedback');

		await page.getByRole('button', { name: 'Play' }).click();
		expect(flash()).toBeNull();

		await page.getByRole('group', { name: 'Demo' }).element().focus();
		await userEvent.keyboard(' ');
		expect(flash()?.getAttribute('data-kind')).toBe('pause');
	});

	it('does not paint its background under a translucent border', async () => {
		player();

		const frame = page.getByRole('group', { name: 'Demo' }).element();
		expect(getComputedStyle(frame).backgroundClip).toBe('padding-box');
	});

	it('fills the frame up to its border, leaving no gap around the picture', async () => {
		player();

		const frame = page.getByRole('group', { name: 'Demo' }).element();
		const box = video().getBoundingClientRect();
		expect(box.width).toBeCloseTo(frame.clientWidth, 0);
		expect(box.height).toBeCloseTo(frame.clientHeight, 0);
	});

	it('has keyboard shortcuts once the player has focus', async () => {
		player();
		const seek = page.getByRole('slider', { name: 'Seek' });
		await expect.element(seek).toBeEnabled();
		page.getByRole('group', { name: 'Demo' }).element().focus();

		await userEvent.keyboard('5');
		await expect.poll(() => video().currentTime).toBeCloseTo(video().duration / 2, 0);

		await userEvent.keyboard('{ArrowLeft}');
		await expect.poll(() => video().currentTime).toBeCloseTo(0, 0);

		await userEvent.keyboard('{ArrowRight}');
		await expect.poll(() => video().currentTime).toBeCloseTo(video().duration, 0);

		await userEvent.keyboard('{Home}');
		await expect.poll(() => video().currentTime).toBeCloseTo(0, 0);

		await userEvent.keyboard('k');
		await expect.poll(() => video().paused).toBe(false);
		await userEvent.keyboard('k');
		await expect.poll(() => video().paused).toBe(true);
	});

	it('mutes with M and changes the volume with the up and down arrows', async () => {
		player({ muted: false });
		page.getByRole('group', { name: 'Demo' }).element().focus();

		await userEvent.keyboard('m');
		expect(video().muted).toBe(true);
		await userEvent.keyboard('m');
		expect(video().muted).toBe(false);

		await userEvent.keyboard('{ArrowDown}{ArrowDown}');
		expect(video().volume).toBeCloseTo(0.9);
		await userEvent.keyboard('{ArrowUp}');
		expect(video().volume).toBeCloseTo(0.95);
	});

	it('goes fullscreen with F and leaves with F', async () => {
		player();
		const frame = page.getByRole('group', { name: 'Demo' }).element();
		frame.focus();
		const isFull = () =>
			frame.hasAttribute('data-expanded') || document.fullscreenElement === frame;

		await userEvent.keyboard('f');
		await expect.poll(isFull).toBe(true);

		await userEvent.keyboard('f');
		await expect.poll(isFull).toBe(false);
	});

	it('leaves the arrows to a focused slider, and does not seek by 5 seconds', async () => {
		player();
		const seek = page.getByRole('slider', { name: 'Seek' });
		await expect.element(seek).toBeEnabled();
		seek.element().focus();

		await userEvent.keyboard('{ArrowRight}');
		await expect.poll(() => video().currentTime).toBeLessThan(2);
	});

	it('turns the shortcuts off on request', async () => {
		player({ showControls: false });
		page.getByRole('group', { name: 'Demo' }).element().focus();

		await userEvent.keyboard('k');
		expect(video().paused).toBe(true);
	});

	it('does not use the native controls', async () => {
		player();

		expect(video().controls).toBe(false);
	});

	it('plays and pauses with the play button', async () => {
		player();
		const play = page.getByRole('button', { name: 'Play' });

		await expect.element(play).toHaveAttribute('aria-pressed', 'false');
		await play.click();
		await expect.poll(() => video().paused).toBe(false);
		await expect.element(play).toHaveAttribute('aria-pressed', 'true');

		await play.click();
		await expect.poll(() => video().paused).toBe(true);
		await expect.element(play).toHaveAttribute('aria-pressed', 'false');
	});

	it('toggles playback when the picture is clicked', async () => {
		player();

		await page.getByTestId('video').click();
		await expect.poll(() => video().paused).toBe(false);
	});

	it('mutes and unmutes', async () => {
		player({ muted: false });
		const mute = page.getByRole('button', { name: 'Mute' });

		await mute.click();
		expect(video().muted).toBe(true);
		await expect.element(mute).toHaveAttribute('aria-pressed', 'true');

		await mute.click();
		expect(video().muted).toBe(false);
	});

	it('sets the volume with its slider', async () => {
		player();
		await page.getByRole('button', { name: 'Mute' }).hover();
		const volume = page.getByRole('slider', { name: 'Volume' });

		await volume.fill('0.5');
		expect(video().volume).toBeCloseTo(0.5);
		await expect.element(volume).toHaveAttribute('aria-valuetext', '50%');
	});

	it('seeks with the seek slider once the duration is known', async () => {
		player();
		const seek = page.getByRole('slider', { name: 'Seek' });

		await expect.element(seek).toBeEnabled();
		await seek.fill('1');
		await expect.poll(() => video().currentTime).toBeCloseTo(1, 0);
		await expect
			.element(seek)
			.toHaveAttribute('aria-valuetext', expect.stringContaining('0:01 of'));
	});

	it('disables the seek slider while the duration is unknown', async () => {
		render(Video, { 'aria-label': 'Demo', 'data-testid': 'video' });

		await expect.element(page.getByRole('slider', { name: 'Seek' })).toBeDisabled();
	});

	it('is operable with the keyboard', async () => {
		player();

		page.getByRole('button', { name: 'Play' }).element().focus();
		await userEvent.keyboard('{Enter}');
		await expect.poll(() => video().paused).toBe(false);
	});

	it('hides the control bar and ignores clicks without controls', async () => {
		player({ showControls: false });

		expect(page.getByRole('button').elements()).toHaveLength(0);
		await page.getByTestId('video').click();
		expect(video().paused).toBe(true);
	});

	it('forwards native attributes', async () => {
		player({ loop: true, poster: '/p.jpg' });

		expect(video().loop).toBe(true);
		expect(video().getAttribute('poster')).toBe('/p.jpg');
	});

	it('only loads the metadata by default', async () => {
		player();

		expect(video().preload).toBe('metadata');
	});

	it('is 16 / 9 by default and follows a custom ratio', async () => {
		const first = await player();
		let box = video().getBoundingClientRect();
		expect(box.width / box.height).toBeCloseTo(16 / 9, 2);
		first.unmount();

		await player({ ratio: 1 });
		box = video().getBoundingClientRect();
		expect(box.width).toBeCloseTo(box.height, 1);
	});

	it('follows the fit', async () => {
		player({ fit: 'cover' });

		expect(getComputedStyle(video()).objectFit).toBe('cover');
	});

	it('merges a custom class on the frame', async () => {
		player({ class: 'extra' });

		const frame = page.getByRole('group', { name: 'Demo' });
		expect(frame.element().classList.contains('extra')).toBe(true);
		expect(frame.element().classList.contains('bd-video')).toBe(true);
	});

	it('follows the theme radius', async () => {
		document.documentElement.style.setProperty('--radius', '7px');
		player();

		const frame = page.getByRole('group', { name: 'Demo' }).element();
		expect(getComputedStyle(frame).borderTopLeftRadius).toBe('7px');
		document.documentElement.style.removeProperty('--radius');
	});
});
