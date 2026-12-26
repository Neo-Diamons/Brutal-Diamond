import { page, userEvent } from 'vitest/browser';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import '#lib/styles/index.css';
import VideoNarrowHarness from './harness/VideoNarrow.test.svelte';
import { video, player } from './helpers';

describe('Video', () => {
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
});
