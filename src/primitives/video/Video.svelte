<script lang="ts" module>
	import type { VideoMessages } from '#lib/utils/i18n/messages.svelte';
	import type { Snippet } from 'svelte';

	import type { VideoPlayerState } from '#lib/primitives/video/player/player.svelte';
	import type { VideoPlayerScreenProps } from '#lib/primitives/video/player/VideoPlayerScreen.svelte';

	/** What the `controls` and `settings` snippets of `Video` receive. */
	export type VideoContext = {
		/** The underlying `<video>` element, once it is mounted. */
		video: HTMLVideoElement | undefined;
		/** State and actions of the player, such as `paused`, `currentTime` or `togglePlay()`. */
		player: VideoPlayerState;
	};

	/**
	 * Props of `Video`, a video player with themed controls laid over the picture. Along the bottom
	 * are play and pause, mute, the elapsed time and fullscreen, above a thin seek bar. Hovering or
	 * focusing mute expands a volume slider to its left. The controls fade out while the video plays.
	 * Fullscreen covers the whole page, even where the browser refuses the Fullscreen API. A settings
	 * button between mute and fullscreen opens a menu above it, with the playback speed. Also accepts
	 * any `<video>` attribute except `controls` and `volume`.
	 *
	 * Pass `<source>` and `<track>` elements as children to offer several formats and captions; any
	 * other child is the fallback shown when the browser cannot play the video. Clicking the picture
	 * or pressing Space or K toggles playback, and the keyboard shortcuts of `VideoPlayer.Root` work
	 * while focus is in the player.
	 *
	 * Add buttons to the bar with the `controls` snippet and `VideoControl`, and entries to the
	 * settings menu with the `settings` snippet and the `VideoMenu` parts. To lay the controls out
	 * yourself, or use them without this look, build the player from `VideoPlayer.Root` and its parts.
	 *
	 * @example
	 * ```svelte
	 * <script lang="ts">
	 * 	import { Video, VideoControl, VideoMenu } from 'brutal-diamond';
	 *
	 * 	let muted = $state(false);
	 * <\/script>
	 *
	 * <Video src="/demo.mp4" poster="/demo.jpg" aria-label="Product demo" bind:muted />
	 *
	 * <Video ratio={1} fit="cover" aria-label="Office tour">
	 * 	<source src="/tour.webm" type="video/webm" />
	 * 	<source src="/tour.mp4" type="video/mp4" />
	 * 	<track kind="captions" src="/tour.vtt" srclang="en" label="English" default />
	 * </Video>
	 *
	 * <Video src="/loop.mp4" autoplay loop muted showControls={false} aria-label="Background loop" />
	 *
	 * <Video src="/demo.mp4" showSettings speeds={[1, 1.5, 2]} aria-label="Lecture">
	 * 	{#snippet controls({ video })}
	 * 		<VideoControl aria-label="Back 10 seconds" onclick={() => video && (video.currentTime -= 10)}>
	 * 			<svg viewBox="0 0 24 24" aria-hidden="true">
	 * 				<path d="M11 5V1L6 6l5 5V7a6 6 0 1 1-6 6H3a8 8 0 1 0 8-8z" fill="currentColor" />
	 * 			</svg>
	 * 		</VideoControl>
	 * 	{/snippet}
	 * 	{#snippet settings()}
	 * 		<VideoMenu.Item onselect={() => console.log('report')}>Report a problem</VideoMenu.Item>
	 * 	{/snippet}
	 * </Video>
	 * ```
	 */
	export type VideoProps = Omit<VideoPlayerScreenProps, 'togglesOnClick'> & {
		/** Shows the control bar. Turn it off for a decorative loop. Defaults to `true`. */
		showControls?: boolean;
		/** Shows the settings button and its menu. Defaults to `true` when a `settings` snippet is given, else `false`. */
		showSettings?: boolean;
		/** Playback speeds offered in the settings menu. Defaults to `[0.5, 0.75, 1, 1.25, 1.5, 2]`. */
		speeds?: number[];
		/** Texts of the controls, to translate or reword. */
		messages?: Partial<VideoMessages>;
		/** Whether the sound is off. Bindable. Defaults to `false`. */
		muted?: boolean;
		/** Current playback speed, where `1` is normal. Bindable. Defaults to `1`. */
		playbackRate?: number;
		/** Extra buttons for the control bar, shown between play and the time. Use `VideoControl` for each. */
		controls?: Snippet<[VideoContext]>;
		/** Extra entries for the settings menu, shown after the playback speed. Use the `VideoMenu` parts. */
		settings?: Snippet<[VideoContext]>;
	};
</script>

<script lang="ts">
	import VideoPlayerFeedback from '#lib/primitives/video/player/VideoPlayerFeedback.svelte';
	import VideoPlayerFullscreen from '#lib/primitives/video/player/VideoPlayerFullscreen.svelte';
	import VideoPlayerPlay from '#lib/primitives/video/player/VideoPlayerPlay.svelte';
	import VideoPlayerRoot from '#lib/primitives/video/player/VideoPlayerRoot.svelte';
	import VideoPlayerScreen from '#lib/primitives/video/player/VideoPlayerScreen.svelte';
	import VideoPlayerSeek from '#lib/primitives/video/player/VideoPlayerSeek.svelte';
	import VideoPlayerSettings from '#lib/primitives/video/player/VideoPlayerSettings.svelte';
	import VideoPlayerSound from '#lib/primitives/video/player/VideoPlayerSound.svelte';
	import VideoPlayerTime from '#lib/primitives/video/player/VideoPlayerTime.svelte';

	let {
		ratio = '16 / 9',
		fit = 'contain',
		showControls = true,
		showSettings,
		speeds,
		messages,
		muted = $bindable(false),
		playbackRate = $bindable(1),
		ref = $bindable(),
		'aria-label': label,
		class: className,
		children: sources,
		controls,
		settings,
		...rest
	}: VideoProps = $props();
</script>

<VideoPlayerRoot
	bind:muted
	bind:playbackRate
	{messages}
	class={['bd-video', className]}
	aria-label={label}
	shortcuts={showControls}
	style={`--bd-ratio: ${ratio}`}
>
	{#snippet children(player)}
		<VideoPlayerScreen {fit} togglesOnClick={showControls} bind:ref {...rest}>
			{@render sources?.()}
		</VideoPlayerScreen>

		<VideoPlayerFeedback />

		{#if showControls}
			<div class="controls">
				<div class="bottom">
					<VideoPlayerPlay />
					{@render controls?.({ video: player.ref, player })}
					<VideoPlayerTime />

					<div class="end">
						<VideoPlayerSound />
						{#if showSettings ?? !!settings}
							<VideoPlayerSettings {speeds}>
								{#snippet children(state)}
									{@render settings?.({ video: state.ref, player: state })}
								{/snippet}
							</VideoPlayerSettings>
						{/if}
						<VideoPlayerFullscreen />
					</div>
				</div>
			</div>

			<div class="seekbar">
				<VideoPlayerSeek />
			</div>
		{/if}
	{/snippet}
</VideoPlayerRoot>

<style>
	@layer bd.components {
		:global(.bd-video) {
			position: relative;
			box-sizing: content-box;
			overflow: hidden;
			aspect-ratio: var(--bd-ratio);
			border: var(--video-border);
			border-radius: var(--radius);
			background-color: var(--video-bg);
			background-clip: padding-box;
			box-shadow: var(--video-shadow);
		}

		:global(.bd-video:fullscreen) {
			height: 100%;
			aspect-ratio: auto;
			border: none;
			border-radius: 0;
		}

		:global(.bd-video[data-expanded]) {
			width: auto;
			aspect-ratio: auto;
			border: none;
			border-radius: 0;
		}

		:global(.bd-video video) {
			height: 100%;
		}

		.controls {
			position: absolute;
			inset: 0;
			display: flex;
			flex-direction: column;
			justify-content: flex-end;
			box-sizing: border-box;
			padding: var(--video-controls-inset);
			padding-block-end: calc(var(--video-controls-inset) / 2 + var(--video-progress-hit));
			background: linear-gradient(to top, var(--video-controls-scrim), transparent 45%);
			color: var(--video-controls-fg);
			pointer-events: none;
			transition: opacity var(--duration-state);
		}

		:global(.bd-video):has(:global([data-video-play][aria-pressed='true'])):not(
				:hover,
				:has(:global(:focus-visible)),
				:has(:global([aria-expanded='true']))
			)
			.controls {
			opacity: 0;
		}

		.bottom {
			display: flex;
			align-items: center;
			gap: var(--video-controls-gap);
		}

		.end {
			display: flex;
			align-items: center;
			gap: var(--video-controls-gap);
			margin-inline-start: auto;
		}

		.seekbar {
			position: absolute;
			inset-inline: var(--video-controls-inset);
			inset-block-end: calc(var(--video-controls-inset) / 2);
			color: var(--video-controls-fg);
		}
	}
</style>
