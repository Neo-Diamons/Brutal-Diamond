import { page } from 'vitest/browser';
import { describe, expect, it } from 'vitest';
import '#lib/styles/index.css';
import { video, player } from './helpers';

describe('Video', () => {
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

	it('follows the theme radius', async () => {
		document.documentElement.style.setProperty('--radius', '7px');
		player();

		const frame = page.getByRole('group', { name: 'Demo' }).element();
		expect(getComputedStyle(frame).borderTopLeftRadius).toBe('7px');
		document.documentElement.style.removeProperty('--radius');
	});
});
