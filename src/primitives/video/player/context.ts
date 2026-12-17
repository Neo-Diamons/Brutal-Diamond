import { getContext } from 'svelte';

import type { VideoPlayerState } from './player.svelte';

/** Context key under which `VideoPlayer.Root` shares the player with its parts. */
export const VIDEO_PLAYER = Symbol.for('bd-video-player');

/**
 * Reads the player a part belongs to, and fails clearly when used outside `VideoPlayer.Root`.
 *
 * @param part - Name of the part asking, for the error message.
 */
export function getVideoPlayer(part: string): VideoPlayerState {
	const player = getContext<VideoPlayerState | undefined>(VIDEO_PLAYER);
	if (!player) throw new Error(`${part} must be used inside VideoPlayer.Root`);

	return player;
}
