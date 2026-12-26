<script lang="ts" module>
	import type { VideoMessages } from '#lib/utils/i18n/messages.svelte';
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	import type { VideoPlayerState } from './player.svelte';

	/**
	 * Props of `VideoPlayer.Root`, which holds the state shared by the parts of a video player and
	 * renders the element that goes fullscreen. Also accepts any `<div>` attribute.
	 *
	 * Use the parts anywhere inside it, in any layout and with your own styles, instead of the ready-made
	 * `Video`: `VideoPlayer.Screen` for the picture, and `Play`, `Time`, `Seek`, `Sound`, `Settings`,
	 * `Fullscreen` and `Feedback` for the controls. The `children` snippet receives the player state, to
	 * build controls of your own.
	 *
	 * @example
	 * ```svelte
	 * <script lang="ts">
	 * 	import { VideoControl, VideoPlayer } from 'brutal-diamond';
	 * <\/script>
	 *
	 * <VideoPlayer.Root aria-label="Lecture">
	 * 	{#snippet children(player)}
	 * 		<VideoPlayer.Screen src="/lecture.mp4" />
	 *
	 * 		<div style="display: flex; align-items: center; gap: 0.5rem">
	 * 			<VideoPlayer.Play />
	 * 			<VideoPlayer.Seek />
	 * 			<VideoPlayer.Time />
	 * 			<VideoControl aria-label="Back 10 seconds" onclick={() => (player.currentTime -= 10)}>
	 * 				-10
	 * 			</VideoControl>
	 * 			<VideoPlayer.Sound />
	 * 			<VideoPlayer.Fullscreen />
	 * 		</div>
	 * 	{/snippet}
	 * </VideoPlayer.Root>
	 * ```
	 */
	export type VideoPlayerRootProps = Omit<HTMLAttributes<HTMLDivElement>, 'children'> & {
		/** Whether the sound is off. Bindable. Defaults to `false`. */
		muted?: boolean;
		/** Playback speed, where `1` is normal. Bindable. Defaults to `1`. */
		playbackRate?: number;
		/**
		 * Keyboard shortcuts while focus is in the player: Space or K plays and pauses, the left and
		 * right arrows seek 5 seconds and J and L seek 10, the up and down arrows change the volume,
		 * the digits jump to a tenth of the video, Home and End go to its start and end, M mutes and
		 * F toggles fullscreen. Sliders and the menu keep the keys they use themselves. Defaults to
		 * `true`.
		 */
		shortcuts?: boolean;
		/** State and actions of the player. Bindable. */
		player?: VideoPlayerState;
		/** Texts of the player parts, to translate or reword. */
		messages?: Partial<VideoMessages>;
		/** The parts of the player. Receives the player state. */
		children?: Snippet<[VideoPlayerState]>;
	};
</script>

<script lang="ts">
	import { VIDEO_MESSAGES } from './messages';
	import { setContext } from 'svelte';

	import { VIDEO_PLAYER } from './context';
	import { VideoPlayerState as State } from './player.svelte';
	import { getShortcut, type VideoShortcut } from './shortcuts';

	let {
		muted = $bindable(false),
		playbackRate = $bindable(1),
		shortcuts = true,
		player = $bindable(),
		messages,
		class: className,
		children,
		onkeydown,
		...rest
	}: VideoPlayerRootProps = $props();

	const state = new State({
		get muted() {
			return muted;
		},
		set muted(next) {
			muted = Boolean(next);
		},
		get playbackRate() {
			return playbackRate;
		},
		set playbackRate(next) {
			playbackRate = next;
		}
	});

	player = state;
	setContext(VIDEO_PLAYER, state);
	setContext(VIDEO_MESSAGES, () => messages);

	function handleKeydown(event: KeyboardEvent & { currentTarget: HTMLDivElement }): void {
		onkeydown?.(event);
		if (event.defaultPrevented || !shortcuts) return;

		const hasModifier = event.ctrlKey || event.metaKey || event.altKey;
		if (hasModifier) return;

		const target = event.target as HTMLElement;
		const isInMenu = target.closest('[data-video-menu]') !== null;
		if (isInMenu) return;

		const isRange = target.matches('input[type="range"]');
		const isButton = target.closest('button') !== null;
		const rtl = getComputedStyle(event.currentTarget).direction === 'rtl';
		const shortcut = getShortcut(event.key, { isRange, isButton, rtl });
		if (!shortcut) return;

		event.preventDefault();
		run(shortcut);
	}

	function run(shortcut: VideoShortcut): void {
		if (shortcut.type === 'toggle') state.togglePlayFromPicture();
		if (shortcut.type === 'seek-by') state.seekBy(shortcut.seconds);
		if (shortcut.type === 'seek-to') state.seekToRatio(shortcut.ratio);
		if (shortcut.type === 'volume-by') state.changeVolume(shortcut.delta);
		if (shortcut.type === 'mute') state.toggleMute();
		if (shortcut.type === 'fullscreen') void state.toggleFullscreen();
	}

	function leaveExpanded(event: KeyboardEvent): void {
		if (event.key === 'Escape') state.isExpanded = false;
	}
</script>

<svelte:document onfullscreenchange={() => state.syncFullscreen()} />
<svelte:window onkeydown={state.isExpanded ? leaveExpanded : undefined} />

<div
	bind:this={state.frame}
	class={['root', className]}
	role="group"
	tabindex="-1"
	data-expanded={state.isExpanded || undefined}
	onkeydown={handleKeydown}
	{...rest}
>
	{@render children?.(state)}
</div>

<style>
	@layer bd.components {
		.root[data-expanded] {
			position: fixed;
			inset: 0;
			z-index: 2147483647;
			background-color: var(--video-bg);
		}

		.root:fullscreen {
			background-color: var(--video-bg);
		}
	}
</style>
