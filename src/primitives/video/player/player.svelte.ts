import { tick } from 'svelte';

/** Values a `VideoPlayer.Root` lets its parent bind to. */
export type VideoPlayerBindings = {
	/** Whether the sound is off. */
	muted: boolean | null | undefined;
	/** Playback speed, where `1` is normal. */
	playbackRate: number;
};

/** What a flash over the picture shows. */
export type VideoPlayerFeedback = {
	/** Whether the video started or stopped. */
	kind: 'play' | 'pause';
	/** Changes on each toggle, to restart the flash. */
	id: number;
};

/** Loudness of the sound, for choosing an icon. */
export type VideoVolumeLevel = 'muted' | 'low' | 'high';

/**
 * State and actions of a video player, shared by every part inside a `VideoPlayer.Root`. Read it
 * from the `children` snippet of the root, or bind it with `bind:player`, to build your own
 * controls.
 */
export class VideoPlayerState {
	/** The `<video>` element, once mounted. */
	ref = $state<HTMLVideoElement>();
	/** The element that goes fullscreen: the root of the player. */
	frame = $state<HTMLElement>();
	/** Whether the video is paused. */
	paused = $state(true);
	/** Whether the video played to its end. */
	ended = $state(false);
	/** Position of the playhead, in seconds. */
	currentTime = $state(0);
	/** Length of the video, in seconds. `NaN` until it is known. */
	duration = $state(0);
	/** Loudness from `0` to `1`. */
	volume = $state(1);
	/** Whether the browser shows the player fullscreen. */
	isFullscreen = $state(false);
	/** Whether the player covers the page because the browser refused fullscreen. */
	isExpanded = $state(false);
	/** Whether the time shows what remains instead of what elapsed. */
	showRemaining = $state(false);
	/** Whether the settings menu is shown. */
	settingsOpen = $state(false);
	/** Whether the settings menu was shown when the pointer last went down. */
	menuWasOpen = false;
	/** Last play or pause done from the picture, for the flash. */
	feedback = $state<VideoPlayerFeedback>();

	#bindings: VideoPlayerBindings;
	#feedbackCount = 0;

	constructor(bindings: VideoPlayerBindings) {
		this.#bindings = bindings;
	}

	/** Whether the sound is off. */
	get muted(): boolean {
		return Boolean(this.#bindings.muted);
	}

	set muted(next: boolean | null | undefined) {
		this.#bindings.muted = Boolean(next);
	}

	/** Playback speed, where `1` is normal. */
	get playbackRate(): number {
		return this.#bindings.playbackRate;
	}

	set playbackRate(next: number) {
		this.#bindings.playbackRate = next;
	}

	/** Length of the video in seconds, or `0` while it is unknown. */
	get knownDuration(): number {
		return Number.isFinite(this.duration) ? this.duration : 0;
	}

	/** Loudness bucket of the sound, `'muted'` when it is off or at zero. */
	get volumeLevel(): VideoVolumeLevel {
		if (this.muted || this.volume === 0) return 'muted';
		if (this.volume < 0.5) return 'low';

		return 'high';
	}

	/** Loudness the volume slider shows: zero while muted. */
	get shownVolume(): number {
		return this.volumeLevel === 'muted' ? 0 : this.volume;
	}

	/** Plays the video, or pauses it. Replays from the start once it ended. */
	togglePlay(): void {
		if (!this.ref) return;

		if (this.ref.paused) {
			this.ref.play().catch(() => undefined);
			return;
		}

		this.ref.pause();
	}

	/** Plays or pauses, and flashes the new state over the picture. */
	togglePlayFromPicture(): void {
		const willPlay = this.ref?.paused ?? true;

		this.togglePlay();

		this.#feedbackCount += 1;
		this.feedback = { kind: willPlay ? 'play' : 'pause', id: this.#feedbackCount };
	}

	/** Turns the sound off, or back on at a level that can be heard. */
	toggleMute(): void {
		if (this.volumeLevel !== 'muted') {
			this.muted = true;
			return;
		}

		this.muted = false;
		if (this.volume === 0) this.volume = 0.5;
	}

	/**
	 * Sets the loudness and turns the sound on.
	 *
	 * @param level - Loudness from `0` to `1`.
	 */
	setVolume(level: number): void {
		this.volume = level;
		this.muted = false;
	}

	/**
	 * Moves the playhead, staying inside the video.
	 *
	 * @param seconds - How far to move; negative goes back.
	 */
	seekBy(seconds: number): void {
		if (!this.ref) return;

		const target = this.ref.currentTime + seconds;
		const end = this.knownDuration || target;

		this.ref.currentTime = Math.min(Math.max(0, target), end);
	}

	/**
	 * Moves the playhead to a fraction of the video.
	 *
	 * @param ratio - Position from `0`, the start, to `1`, the end.
	 */
	seekToRatio(ratio: number): void {
		if (!this.ref || !this.knownDuration) return;

		this.ref.currentTime = this.knownDuration * ratio;
	}

	/**
	 * Makes the sound louder or quieter, and turns it on.
	 *
	 * @param delta - Change of loudness; negative is quieter.
	 */
	changeVolume(delta: number): void {
		const next = Math.min(1, Math.max(0, this.shownVolume + delta));

		this.setVolume(Math.round(next * 100) / 100);
	}

	/** Enters or leaves fullscreen, covering the whole page where the browser refuses it. */
	async toggleFullscreen(): Promise<void> {
		if (this.isExpanded) {
			this.isExpanded = false;
			return;
		}

		if (document.fullscreenElement) {
			await document.exitFullscreen();
			return;
		}

		try {
			await this.frame?.requestFullscreen();
		} catch {
			this.isExpanded = true;
		}
	}

	/** Follows the browser entering or leaving fullscreen. */
	syncFullscreen(): void {
		this.isFullscreen = document.fullscreenElement === this.frame;
	}

	/**
	 * Closes the settings menu.
	 *
	 * @param restoreFocus - Whether focus goes back to the settings button.
	 */
	closeSettings(restoreFocus = false): void {
		this.settingsOpen = false;
		if (!restoreFocus) return;

		void tick().then(() =>
			this.frame?.querySelector<HTMLElement>('[data-video-settings]')?.focus()
		);
	}
}
