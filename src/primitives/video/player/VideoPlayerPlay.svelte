<script lang="ts" module>
	import type { Snippet } from 'svelte';

	import type { VideoControlProps } from '#lib/primitives/video/control/VideoControl.svelte';
	import type { VideoPlayerState } from './player.svelte';

	/**
	 * Props of `VideoPlayer.Play`, the button that plays and pauses, and replays once the video
	 * ended. Also accepts any `VideoControl` prop except `onclick`. Pass `children` to draw your own
	 * icon.
	 *
	 * @example
	 * ```svelte
	 * <script lang="ts">
	 * 	import { VideoPlayer } from 'brutal-diamond';
	 * <\/script>
	 *
	 * <VideoPlayer.Root aria-label="Lecture">
	 * 	<VideoPlayer.Screen src="/lecture.mp4" />
	 * 	<VideoPlayer.Play />
	 * </VideoPlayer.Root>
	 * ```
	 */
	export type VideoPlayerPlayProps = Omit<VideoControlProps, 'onclick' | 'children'> & {
		/** Replaces the built-in icon. Receives the player state. */
		children?: Snippet<[VideoPlayerState]>;
	};
</script>

<script lang="ts">
	import { useVideoMessages } from '#lib/primitives/video/player/messages';
	import { getVideoPlayer } from './context';
	import VideoControl from '#lib/primitives/video/control/VideoControl.svelte';

	let { children, ...rest }: VideoPlayerPlayProps = $props();

	const messages = useVideoMessages();
	const text = $derived(messages());

	const player = getVideoPlayer('VideoPlayer.Play');
</script>

<VideoControl
	aria-label={player.ended ? text.replay : text.play}
	data-video-play=""
	aria-pressed={player.ended ? undefined : !player.paused}
	{...rest}
	onclick={() => player.togglePlay()}
>
	{#if children}
		{@render children(player)}
	{:else}
		<svg viewBox="0 0 24 24" aria-hidden="true">
			{#if player.ended}
				<path
					d="M12 5V1L7 6l5 5V7c3.31 0 6 2.69 6 6s-2.69 6-6 6-6-2.69-6-6H4c0 4.42 3.58 8 8 8s8-3.58 8-8-3.58-8-8-8z"
					fill="currentColor"
				/>
			{:else if player.paused}
				<path d="M8 5v14l11-7z" fill="currentColor" />
			{:else}
				<path d="M7 5h4v14H7zM13 5h4v14h-4z" fill="currentColor" />
			{/if}
		</svg>
	{/if}
</VideoControl>
