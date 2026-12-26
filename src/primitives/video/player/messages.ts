import { getContext } from 'svelte';

import { resolveMessages, type VideoMessages } from '#lib/utils/i18n/messages.svelte';

/** Context key under which `VideoPlayer.Root` shares its texts with the parts. */
export const VIDEO_MESSAGES = Symbol.for('bd-video-messages');

const defaultMessages: VideoMessages = {
	play: 'Play',
	replay: 'Replay',
	fullscreen: 'Fullscreen',
	seek: 'Seek',
	position: (elapsed, total) => `${elapsed} of ${total}`,
	time: (shown, total) => `${shown} / ${total}, remaining time`,
	mute: 'Mute',
	volume: 'Volume',
	settings: 'Settings',
	playbackSpeed: 'Playback speed',
	speed: 'Speed',
	normalSpeed: 'Normal',
	back: (label) => `${label}, back`
};

/**
 * Gives a part of the player its texts. Call it while the part is being set up.
 *
 * @returns A function reading the current texts.
 */
export function useVideoMessages(): () => VideoMessages {
	const own = getContext<(() => Partial<VideoMessages> | undefined) | undefined>(VIDEO_MESSAGES);
	return () => resolveMessages('video', defaultMessages, own?.());
}
