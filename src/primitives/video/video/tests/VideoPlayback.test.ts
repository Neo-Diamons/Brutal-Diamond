import { page, userEvent } from 'vitest/browser';
import { describe, expect, it } from 'vitest';
import '#lib/styles/index.css';
import { video, player } from './helpers';

describe('Video', () => {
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
});
