<script lang="ts" module>
	import type { VideoControlProps } from '#lib/primitives/video/control/VideoControl.svelte';

	/**
	 * Props of `VideoPlayer.Time`, the elapsed and total time. Clicking it shows the time remaining
	 * instead. Also accepts any `VideoControl` prop except `onclick` and `children`.
	 *
	 * @example
	 * ```svelte
	 * <script lang="ts">
	 * 	import { VideoPlayer } from 'brutal-diamond';
	 * <\/script>
	 *
	 * <VideoPlayer.Root aria-label="Lecture">
	 * 	<VideoPlayer.Screen src="/lecture.mp4" />
	 * 	<VideoPlayer.Time />
	 * </VideoPlayer.Root>
	 * ```
	 */
	export type VideoPlayerTimeProps = Omit<VideoControlProps, 'onclick' | 'children'>;
</script>

<script lang="ts">
	import { useVideoMessages } from '#lib/primitives/video/player/messages';
	import { getVideoPlayer } from './context';
	import { formatTime } from './time';
	import VideoControl from '#lib/primitives/video/control/VideoControl.svelte';

	let { ...rest }: VideoPlayerTimeProps = $props();

	const messages = useVideoMessages();
	const text = $derived(messages());

	const player = getVideoPlayer('VideoPlayer.Time');

	const elapsed = $derived(formatTime(player.currentTime));
	const remaining = $derived(formatTime(player.knownDuration - player.currentTime));
	const shown = $derived(player.showRemaining ? `-${remaining}` : elapsed);
	const total = $derived(formatTime(player.knownDuration));
</script>

<VideoControl
	aria-label={text.time(shown, total)}
	aria-pressed={player.showRemaining}
	{...rest}
	onclick={() => (player.showRemaining = !player.showRemaining)}
>
	<span class="time" dir="ltr">{`${shown} / ${total}`}</span>
</VideoControl>

<style>
	@layer bd.components {
		.time {
			font: var(--font-field);
			font-variant-numeric: tabular-nums;
			white-space: nowrap;
		}
	}
</style>
