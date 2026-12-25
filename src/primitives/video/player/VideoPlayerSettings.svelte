<script lang="ts" module>
	import type { Snippet } from 'svelte';

	import type { VideoPlayerState } from './player.svelte';

	/**
	 * Props of `VideoPlayer.Settings`, the settings button and the menu it opens above itself, with
	 * the playback speed. Add your own entries as `children`, with the `VideoMenu` parts.
	 *
	 * @example
	 * ```svelte
	 * <script lang="ts">
	 * 	import { VideoMenu, VideoPlayer } from 'brutal-diamond';
	 *
	 * 	let looping = $state(false);
	 * <\/script>
	 *
	 * <VideoPlayer.Root aria-label="Lecture">
	 * 	<VideoPlayer.Screen src="/lecture.mp4" loop={looping} />
	 * 	<VideoPlayer.Settings speeds={[1, 1.5, 2]}>
	 * 		{#snippet children()}
	 * 			<VideoMenu.Toggle bind:checked={looping}>Loop</VideoMenu.Toggle>
	 * 		{/snippet}
	 * 	</VideoPlayer.Settings>
	 * </VideoPlayer.Root>
	 * ```
	 */
	export type VideoPlayerSettingsProps = {
		/** Playback speeds the slider snaps to. Defaults to `[0.5, 0.75, 1, 1.25, 1.5, 2]`. */
		speeds?: number[];
		/** Extra entries, shown after the playback speed. Receives the player state. */
		children?: Snippet<[VideoPlayerState]>;
		/** Class added to the box around the button and its menu. */
		class?: string;
	};
</script>

<script lang="ts">
	import { useVideoMessages } from '#lib/primitives/video/player/messages';
	import { getVideoPlayer } from './context';
	import VideoControl from '#lib/primitives/video/control/VideoControl.svelte';
	import VideoMenuPanel from '#lib/primitives/video/menu/VideoMenuPanel.svelte';
	import VideoMenuSlider from '#lib/primitives/video/menu/VideoMenuSlider.svelte';
	import VideoMenuSub from '#lib/primitives/video/menu/VideoMenuSub.svelte';

	let {
		speeds = [0.5, 0.75, 1, 1.25, 1.5, 2],
		class: className,
		children
	}: VideoPlayerSettingsProps = $props();

	const messages = useVideoMessages();
	const text = $derived(messages());

	const player = getVideoPlayer('VideoPlayer.Settings');
	const uid = $props.id();
	const menuId = `${uid}-settings`;

	function formatSpeed(speed: number): string {
		return speed === 1 ? text.normalSpeed : `${speed}×`;
	}

	function formatSpeedMark(speed: number): string {
		return `${speed}×`;
	}

	function closeOnOutsidePointer(event: PointerEvent): void {
		const target = event.target as Element;
		const isInside = target.closest('[data-video-menu], [data-video-settings]') !== null;
		if (isInside) return;

		player.closeSettings();
	}
</script>

<svelte:document onpointerdown={player.settingsOpen ? closeOnOutsidePointer : undefined} />

<div class={['settings', className]}>
	<VideoControl
		aria-label={text.settings}
		aria-haspopup="dialog"
		aria-expanded={player.settingsOpen}
		aria-controls={menuId}
		data-video-settings=""
		onclick={() => (player.settingsOpen = !player.settingsOpen)}
	>
		<svg viewBox="0 0 24 24" aria-hidden="true">
			<path d="M4 7h9M19 7h1M4 17h1M11 17h9" stroke="currentColor" stroke-width="2" fill="none" />
			<circle cx="16" cy="7" r="2.5" fill="currentColor" />
			<circle cx="8" cy="17" r="2.5" fill="currentColor" />
		</svg>
	</VideoControl>

	<VideoMenuPanel
		id={menuId}
		label={text.settings}
		open={player.settingsOpen}
		onclose={(restoreFocus) => player.closeSettings(restoreFocus)}
	>
		<VideoMenuSub label={text.playbackSpeed} value={formatSpeed(player.playbackRate)}>
			<VideoMenuSlider
				label={text.speed}
				stops={speeds}
				format={formatSpeed}
				formatMark={formatSpeedMark}
				bind:value={player.playbackRate}
			/>
		</VideoMenuSub>
		{@render children?.(player)}
	</VideoMenuPanel>
</div>

<style>
	@layer bd.components {
		.settings {
			position: relative;
			display: inline-flex;
		}
	}
</style>
