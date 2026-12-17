import { VideoControl } from '#lib/primitives/video/control';
import VideoPlayerFeedback from './VideoPlayerFeedback.svelte';
import VideoPlayerFullscreen from './VideoPlayerFullscreen.svelte';
import VideoPlayerPlay from './VideoPlayerPlay.svelte';
import VideoPlayerRoot from './VideoPlayerRoot.svelte';
import VideoPlayerScreen from './VideoPlayerScreen.svelte';
import VideoPlayerSeek from './VideoPlayerSeek.svelte';
import VideoPlayerSettings from './VideoPlayerSettings.svelte';
import VideoPlayerSound from './VideoPlayerSound.svelte';
import VideoPlayerTime from './VideoPlayerTime.svelte';

/** Parts to build a video player of your own: `VideoPlayer.Root`, `VideoPlayer.Screen`, `VideoPlayer.Play`, `VideoPlayer.Time`, `VideoPlayer.Seek`, `VideoPlayer.Sound`, `VideoPlayer.Settings`, `VideoPlayer.Fullscreen`, `VideoPlayer.Feedback` and `VideoPlayer.Control`. */
export const VideoPlayer = {
	Root: VideoPlayerRoot,
	Screen: VideoPlayerScreen,
	Play: VideoPlayerPlay,
	Time: VideoPlayerTime,
	Seek: VideoPlayerSeek,
	Sound: VideoPlayerSound,
	Settings: VideoPlayerSettings,
	Fullscreen: VideoPlayerFullscreen,
	Feedback: VideoPlayerFeedback,
	Control: VideoControl
};

export { VideoPlayerState, type VideoVolumeLevel } from './player.svelte';
export type { VideoFit, VideoPlayerScreenProps } from './VideoPlayerScreen.svelte';
export type { VideoPlayerFeedbackProps } from './VideoPlayerFeedback.svelte';
export type { VideoPlayerFullscreenProps } from './VideoPlayerFullscreen.svelte';
export type { VideoPlayerPlayProps } from './VideoPlayerPlay.svelte';
export type { VideoPlayerRootProps } from './VideoPlayerRoot.svelte';
export type { VideoPlayerSeekProps } from './VideoPlayerSeek.svelte';
export type { VideoPlayerSettingsProps } from './VideoPlayerSettings.svelte';
export type { VideoPlayerSoundProps } from './VideoPlayerSound.svelte';
export type { VideoPlayerTimeProps } from './VideoPlayerTime.svelte';
