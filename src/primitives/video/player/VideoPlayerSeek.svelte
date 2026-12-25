<script lang="ts" module>
	import type { VideoRangeProps } from '#lib/primitives/video/control/VideoRange.svelte';

	/**
	 * Props of `VideoPlayer.Seek`, the thin bar that shows how far the video has played and seeks
	 * when dragged or clicked. Its width follows its container; it is disabled until the length of
	 * the video is known. Also accepts any `<input>` attribute except `type`, `min`, `max`, `step`
	 * and `value`.
	 *
	 * @example
	 * ```svelte
	 * <script lang="ts">
	 * 	import { VideoPlayer } from 'brutal-diamond';
	 * <\/script>
	 *
	 * <VideoPlayer.Root aria-label="Lecture">
	 * 	<VideoPlayer.Screen src="/lecture.mp4" />
	 * 	<VideoPlayer.Seek />
	 * </VideoPlayer.Root>
	 * ```
	 */
	export type VideoPlayerSeekProps = Omit<
		VideoRangeProps,
		'min' | 'max' | 'step' | 'value' | 'type' | 'bind:value'
	>;
</script>

<script lang="ts">
	import { useVideoMessages } from '#lib/primitives/video/player/messages';
	import { getVideoPlayer } from './context';
	import { formatTime } from './time';
	import VideoRange from '#lib/primitives/video/control/VideoRange.svelte';

	let { ...rest }: VideoPlayerSeekProps = $props();

	const messages = useVideoMessages();
	const text = $derived(messages());

	const player = getVideoPlayer('VideoPlayer.Seek');

	const elapsed = $derived(formatTime(player.currentTime));
	const total = $derived(formatTime(player.knownDuration));
</script>

<VideoRange
	aria-label={text.seek}
	aria-valuetext={text.position(elapsed, total)}
	disabled={!player.knownDuration}
	{...rest}
	min={0}
	max={player.knownDuration}
	step="any"
	bind:value={player.currentTime}
/>
