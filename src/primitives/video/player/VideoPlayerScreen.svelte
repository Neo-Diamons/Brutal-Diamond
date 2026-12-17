<script lang="ts" module>
	import type { HTMLVideoAttributes } from 'svelte/elements';

	/** How a video fills its box. */
	export type VideoFit = 'contain' | 'cover' | 'fill' | 'none' | 'scale-down';

	/**
	 * Props of `VideoPlayer.Screen`, the picture of a video player. Also accepts any `<video>`
	 * attribute except `controls`, `volume`, `muted` and `playbackRate`, which the root manages.
	 *
	 * Pass `<source>` and `<track>` elements as children to offer several formats and captions; any
	 * other child is the fallback shown when the browser cannot play the video.
	 *
	 * @example
	 * ```svelte
	 * <script lang="ts">
	 * 	import { VideoPlayer } from 'brutal-diamond';
	 * <\/script>
	 *
	 * <VideoPlayer.Root aria-label="Tour">
	 * 	<VideoPlayer.Screen ratio="16 / 9" fit="cover" poster="/tour.jpg">
	 * 		<source src="/tour.webm" type="video/webm" />
	 * 		<track kind="captions" src="/tour.vtt" srclang="en" label="English" default />
	 * 	</VideoPlayer.Screen>
	 * </VideoPlayer.Root>
	 * ```
	 */
	export type VideoPlayerScreenProps = Omit<
		HTMLVideoAttributes,
		'controls' | 'volume' | 'muted' | 'playbackRate'
	> & {
		/** Aspect ratio of the picture, like `'16 / 9'` or `1`. Without it the video keeps its own. */
		ratio?: string | number;
		/** How the video fills its box. Defaults to `'contain'`. */
		fit?: VideoFit;
		/** Clicking the picture plays or pauses, with a flash. Defaults to `true`. */
		togglesOnClick?: boolean;
		/** The underlying `<video>` element, for calls such as `play()`. Bindable. */
		ref?: HTMLVideoElement;
	};
</script>

<script lang="ts">
	import { getVideoPlayer } from './context';

	let {
		ratio,
		fit = 'contain',
		togglesOnClick = true,
		preload = 'metadata',
		ref = $bindable(),
		class: className,
		style,
		children,
		...rest
	}: VideoPlayerScreenProps = $props();

	const player = getVideoPlayer('VideoPlayer.Screen');

	function handlePointerDown(): void {
		player.menuWasOpen = player.settingsOpen;
	}

	function handleClick(): void {
		if (player.menuWasOpen) {
			player.menuWasOpen = false;
			return;
		}

		player.togglePlayFromPicture();
	}
</script>

<video
	bind:this={
		() => player.ref,
		(element) => {
			player.ref = element;
			ref = element;
		}
	}
	bind:paused={player.paused}
	bind:ended={player.ended}
	bind:currentTime={player.currentTime}
	bind:duration={player.duration}
	bind:muted={player.muted}
	bind:volume={player.volume}
	bind:playbackRate={player.playbackRate}
	class={['screen', className]}
	style:aspect-ratio={ratio}
	style:object-fit={fit}
	{style}
	{preload}
	onpointerdown={togglesOnClick ? handlePointerDown : undefined}
	onclick={togglesOnClick ? handleClick : undefined}
	{...rest}
>
	{@render children?.()}
</video>

<style>
	@layer bd.components {
		.screen {
			display: block;
			width: 100%;
		}
	}
</style>
