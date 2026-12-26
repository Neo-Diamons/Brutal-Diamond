import { page, userEvent } from 'vitest/browser';
import { describe, expect, it } from 'vitest';
import '#lib/styles/index.css';
import { video, player } from './helpers';

describe('Video', () => {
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
});
