import { page, userEvent } from 'vitest/browser';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import '#lib/styles/index.css';
import Video from '#lib/primitives/video/video/Video.svelte';
import { video, player } from './helpers';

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
});
