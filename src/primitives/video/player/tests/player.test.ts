import { describe, expect, it, vi } from 'vitest';

import { VideoPlayerState } from '#lib/primitives/video/player/player.svelte';

const create = () => new VideoPlayerState({ muted: false, playbackRate: 1 });

const fakeVideo = (overrides: Partial<HTMLVideoElement> = {}) =>
	({
		paused: true,
		currentTime: 0,
		play: vi.fn(() => Promise.resolve()),
		pause: vi.fn(),
		...overrides
	}) as unknown as HTMLVideoElement;

describe('VideoPlayerState without a video', () => {
	it('ignores every action on the picture', () => {
		const player = create();

		expect(() => {
			player.togglePlay();
			player.seekBy(5);
			player.seekToRatio(0.5);
		}).not.toThrow();
		expect(player.ref).toBeUndefined();
	});

	it('flashes a play when a toggle from the picture has no video to ask', () => {
		const player = create();

		player.togglePlayFromPicture();
		expect(player.feedback).toEqual({ kind: 'play', id: 1 });
	});
});

describe('VideoPlayerState playback', () => {
	it('plays a paused video and pauses a playing one', () => {
		const player = create();
		player.ref = fakeVideo();

		player.togglePlay();
		expect(player.ref.play).toHaveBeenCalledOnce();

		(player.ref as { paused: boolean }).paused = false;
		player.togglePlay();
		expect(player.ref.pause).toHaveBeenCalledOnce();
	});

	it('swallows the refusal of the browser to play', async () => {
		const player = create();
		player.ref = fakeVideo({ play: () => Promise.reject(new Error('NotAllowedError')) });

		player.togglePlay();
		await Promise.resolve();
		expect(player.ref.paused).toBe(true);
	});

	it('flashes a pause when the video was playing', () => {
		const player = create();
		player.ref = fakeVideo({ paused: false });

		player.togglePlayFromPicture();
		expect(player.feedback).toEqual({ kind: 'pause', id: 1 });
		player.togglePlayFromPicture();
		expect(player.feedback?.id).toBe(2);
	});
});

describe('VideoPlayerState seeking', () => {
	it('stays inside the video', () => {
		const player = create();
		player.ref = fakeVideo({ currentTime: 3 });
		player.duration = 10;

		player.seekBy(-5);
		expect(player.ref.currentTime).toBe(0);
		player.seekBy(50);
		expect(player.ref.currentTime).toBe(10);
	});

	it('moves freely forward while the length is unknown', () => {
		const player = create();
		player.ref = fakeVideo({ currentTime: 3 });
		player.duration = NaN;

		player.seekBy(5);
		expect(player.ref.currentTime).toBe(8);
	});

	it('goes to a fraction of the video, and does nothing while the length is unknown', () => {
		const player = create();
		player.ref = fakeVideo();

		player.seekToRatio(0.5);
		expect(player.ref.currentTime).toBe(0);

		player.duration = 8;
		player.seekToRatio(0.5);
		expect(player.ref.currentTime).toBe(4);
	});
});

describe('VideoPlayerState sound', () => {
	it('reads a missing mute state as sound on', () => {
		const player = create();

		player.muted = null;
		expect(player.muted).toBe(false);
		player.muted = undefined;
		expect(player.muted).toBe(false);
	});

	it('brings the volume back to an audible level when unmuting from zero', () => {
		const player = create();
		player.volume = 0;

		expect(player.volumeLevel).toBe('muted');
		player.toggleMute();
		expect(player.muted).toBe(false);
		expect(player.volume).toBe(0.5);
	});

	it('keeps the volume when unmuting and mutes a loud video', () => {
		const player = create();
		player.volume = 0.8;

		player.toggleMute();
		expect(player.muted).toBe(true);
		expect(player.shownVolume).toBe(0);
		player.toggleMute();
		expect(player.volume).toBe(0.8);
		expect(player.volumeLevel).toBe('high');
	});

	it('buckets the volume and clamps changes', () => {
		const player = create();
		player.volume = 0.3;

		expect(player.volumeLevel).toBe('low');
		player.changeVolume(-1);
		expect(player.volume).toBe(0);
		player.changeVolume(2);
		expect(player.volume).toBe(1);
	});
});

describe('VideoPlayerState fullscreen', () => {
	it('covers the page when the browser refuses fullscreen, and leaves on the next toggle', async () => {
		const player = create();
		player.frame = {
			requestFullscreen: () => Promise.reject(new Error('refused'))
		} as unknown as HTMLElement;

		await player.toggleFullscreen();
		expect(player.isExpanded).toBe(true);

		await player.toggleFullscreen();
		expect(player.isExpanded).toBe(false);
	});

	it('does nothing visible when there is no frame to expand', async () => {
		const player = create();

		await player.toggleFullscreen();
		expect(player.isExpanded).toBe(false);
	});

	it('leaves the browser fullscreen when something already is', async () => {
		const player = create();
		const exit = vi.fn(() => Promise.resolve());
		const original = Object.getOwnPropertyDescriptor(Document.prototype, 'fullscreenElement');
		Object.defineProperty(document, 'fullscreenElement', { configurable: true, value: {} });
		document.exitFullscreen = exit;

		try {
			await player.toggleFullscreen();
			expect(exit).toHaveBeenCalledOnce();
		} finally {
			delete (document as unknown as Record<string, unknown>).fullscreenElement;
			if (original) Object.defineProperty(Document.prototype, 'fullscreenElement', original);
		}
	});
});
