<script lang="ts" module>
	import type { Snippet } from 'svelte';

	import type { VideoControlProps } from '#lib/primitives/video/control/VideoControl.svelte';
	import type { VideoPlayerState } from './player.svelte';

	/**
	 * Props of `VideoPlayer.Fullscreen`, the button that enters and leaves fullscreen. It covers the
	 * whole page, even where the browser refuses the Fullscreen API. Also accepts any `VideoControl`
	 * prop except `onclick`. Pass `children` to draw your own icon.
	 *
	 * @example
	 * ```svelte
	 * <script lang="ts">
	 * 	import { VideoPlayer } from 'brutal-diamond';
	 * <\/script>
	 *
	 * <VideoPlayer.Root aria-label="Lecture">
	 * 	<VideoPlayer.Screen src="/lecture.mp4" />
	 * 	<VideoPlayer.Fullscreen />
	 * </VideoPlayer.Root>
	 * ```
	 */
	export type VideoPlayerFullscreenProps = Omit<VideoControlProps, 'onclick' | 'children'> & {
		/** Replaces the built-in icon. Receives the player state. */
		children?: Snippet<[VideoPlayerState]>;
	};
</script>

<script lang="ts">
	import { useVideoMessages } from '#lib/primitives/video/player/messages';
	import { getVideoPlayer } from './context';
	import VideoControl from '#lib/primitives/video/control/VideoControl.svelte';

	let { children, ...rest }: VideoPlayerFullscreenProps = $props();

	const messages = useVideoMessages();
	const text = $derived(messages());

	const player = getVideoPlayer('VideoPlayer.Fullscreen');
</script>

<VideoControl
	aria-label={text.fullscreen}
	aria-pressed={player.isFullscreen || player.isExpanded}
	{...rest}
	onclick={() => player.toggleFullscreen()}
>
	{#if children}
		{@render children(player)}
	{:else}
		<svg viewBox="0 0 24 24" aria-hidden="true">
			<path
				d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"
				stroke="currentColor"
				stroke-width="2"
				fill="none"
			/>
		</svg>
	{/if}
</VideoControl>
