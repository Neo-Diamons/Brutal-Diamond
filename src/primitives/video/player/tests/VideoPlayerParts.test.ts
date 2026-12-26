import { page, userEvent } from 'vitest/browser';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';

import '#lib/styles/index.css';
import { VideoPlayer } from '#lib/primitives/video/player/index';
import VideoPlayerOutsideHarness from './harness/VideoPlayerOutside.test.svelte';
import VideoPlayerPartsHarness from './harness/VideoPlayerParts.test.svelte';
import type { VideoPlayerState } from '#lib/primitives/video/player/player.svelte';

const video = () => page.getByTestId('video').element() as HTMLVideoElement;
const root = () => page.getByTestId('root').element() as HTMLElement;
const sound = () => page.getByTestId('sound').element() as HTMLElement;

afterEach(() => vi.restoreAllMocks());

describe('VideoPlayer.Play and VideoPlayer.Fullscreen', () => {
	it('render your own content with the player', async () => {
		render(VideoPlayerPartsHarness, { custom: true });

		const play = page.getByRole('button', { name: 'Play' });
		await expect.element(play).toHaveTextContent('Custom play');
		await play.click();
		await expect.poll(() => video().paused).toBe(false);
		await expect.element(play).toHaveTextContent('Custom pause');
		await expect
			.element(page.getByRole('button', { name: 'Fullscreen' }))
			.toHaveTextContent('Custom enter');
	});

	it('cover the page when the browser refuses fullscreen, and leave with Escape', async () => {
		vi.spyOn(HTMLElement.prototype, 'requestFullscreen').mockRejectedValue(new Error('refused'));
		render(VideoPlayerPartsHarness);
		const button = page.getByRole('button', { name: 'Fullscreen' });

		await button.click();
		await expect.element(button).toHaveAttribute('aria-pressed', 'true');
		expect(root().hasAttribute('data-expanded')).toBe(true);

		await userEvent.keyboard('{Tab}');
		await userEvent.keyboard('a');
		expect(root().hasAttribute('data-expanded')).toBe(true);

		await userEvent.keyboard('{Escape}');
		await expect.element(button).toHaveAttribute('aria-pressed', 'false');
		expect(root().hasAttribute('data-expanded')).toBe(false);
	});

	it('leave the covered page with the button, and show custom content while covering it', async () => {
		vi.spyOn(HTMLElement.prototype, 'requestFullscreen').mockRejectedValue(new Error('refused'));
		render(VideoPlayerPartsHarness, { custom: true });
		const button = page.getByRole('button', { name: 'Fullscreen' });

		await button.click();
		await expect.element(button).toHaveTextContent('Custom exit');
		await button.click();
		await expect.element(button).toHaveTextContent('Custom enter');
	});
});

describe('VideoPlayer.Root shortcuts', () => {
	it('leaves a key alone when a modifier is held', async () => {
		render(VideoPlayerPartsHarness);
		(root() as HTMLElement).focus();

		await userEvent.keyboard('{Control>}k{/Control}');
		expect(video().paused).toBe(true);

		await userEvent.keyboard('k');
		await expect.poll(() => video().paused).toBe(false);
	});
});

describe('VideoPlayer.Root', () => {
	it('is an empty group when it has no content', async () => {
		render(VideoPlayer.Root, { 'aria-label': 'Bare' });

		await expect.element(page.getByRole('group', { name: 'Bare' })).toBeInTheDocument();
	});
});

describe('VideoPlayer.Settings', () => {
	it('gives its entries the player', async () => {
		render(VideoPlayerPartsHarness);

		await page.getByRole('button', { name: 'Settings' }).click();
		await expect.element(page.getByRole('button', { name: 'Is paused' })).toBeVisible();
	});
});

describe('VideoPlayer.Time', () => {
	it('switches between elapsed and remaining time', async () => {
		render(VideoPlayerPartsHarness);
		const time = page.getByRole('button', { name: /remaining time/ });

		await expect.poll(() => time.element().textContent?.trim()).toBe('0:00 / 0:04');
		await time.click();
		await expect.poll(() => time.element().textContent?.trim()).toBe('-0:04 / 0:04');
		await expect.element(time).toHaveAttribute('aria-pressed', 'true');
		await time.click();
		await expect.element(time).toHaveAttribute('aria-pressed', 'false');
	});
});

describe('VideoPlayer.Sound placement', () => {
	it.each(['ltr', 'rtl'] as const)(
		'moves the slider above the button when nothing leaves room before it, in %s',
		async (dir) => {
			render(VideoPlayerPartsHarness, { layout: 'alone', dir });

			sound().dispatchEvent(new PointerEvent('pointerenter'));
			await expect.poll(() => sound().dataset.placement).toBe('top');
		}
	);

	it.each(['ltr', 'rtl'] as const)(
		'measures from the previous control when there is one, in %s',
		async (dir) => {
			render(VideoPlayerPartsHarness, { dir });

			sound().dispatchEvent(new PointerEvent('pointerenter'));
			await expect.poll(() => sound().dataset.placement).toBe('top');
		}
	);

	it('keeps the slider inline when the size of the player is unknown', async () => {
		let player: VideoPlayerState | undefined;
		render(VideoPlayerPartsHarness, { layout: 'alone', onplayer: (state) => (player = state) });
		await expect.poll(() => player).toBeDefined();

		player!.frame = undefined;
		sound().dispatchEvent(new PointerEvent('pointerenter'));
		await expect.poll(() => sound().dataset.placement).toBe('inline');
	});
});

describe('VideoPlayer parts outside VideoPlayer.Root', () => {
	it.each([
		'Screen',
		'Feedback',
		'Play',
		'Seek',
		'Time',
		'Sound',
		'Settings',
		'Fullscreen'
	] as const)('%s fails clearly', async (part) => {
		render(VideoPlayerOutsideHarness, { part });

		await expect
			.poll(() => page.getByTestId('error').element().textContent)
			.toBe(`VideoPlayer.${part} must be used inside VideoPlayer.Root`);
	});
});
