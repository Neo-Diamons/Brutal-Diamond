<script lang="ts" module>
	import type { HTMLAttributes } from 'svelte/elements';

	/**
	 * Props of `VideoPlayer.Sound`, the mute button with a volume slider that expands beside it when
	 * hovered or focused. The slider opens towards the start of the row, so place the group at the
	 * end of it. Where the row has no room for it, an upright slider opens above the button instead.
	 * Also accepts any `<div>` attribute.
	 *
	 * @example
	 * ```svelte
	 * <script lang="ts">
	 * 	import { VideoPlayer } from 'brutal-diamond';
	 * <\/script>
	 *
	 * <VideoPlayer.Root aria-label="Lecture">
	 * 	<VideoPlayer.Screen src="/lecture.mp4" />
	 * 	<VideoPlayer.Sound />
	 * </VideoPlayer.Root>
	 * ```
	 */
	export type VideoPlayerSoundProps = Omit<HTMLAttributes<HTMLDivElement>, 'children'>;
</script>

<script lang="ts">
	import { useVideoMessages } from '#lib/primitives/video/player/messages';
	import VideoControl from '#lib/primitives/video/control/VideoControl.svelte';
	import VideoRange from '#lib/primitives/video/control/VideoRange.svelte';

	import { getVideoPlayer } from './context';

	let { class: className, ...rest }: VideoPlayerSoundProps = $props();

	const messages = useVideoMessages();
	const text = $derived(messages());

	const player = getVideoPlayer('VideoPlayer.Sound');

	let volume = $state<HTMLDivElement>();
	let placement = $state<'inline' | 'top'>('inline');

	function measureNeededWidth(element: HTMLElement): number {
		const probe = document.createElement('div');
		probe.style.cssText =
			'position: absolute; visibility: hidden; width: calc(var(--video-volume-width) + 2 * var(--video-controls-inset))';

		element.append(probe);
		const width = probe.getBoundingClientRect().width;
		probe.remove();

		return width;
	}

	function measureFreeWidth(element: HTMLElement, isRtl: boolean): number {
		const frame = player.frame;
		if (!frame) return Infinity;

		const own = element.getBoundingClientRect();
		let node: HTMLElement | null = element;

		while (node && node !== frame) {
			const previous: Element | null = node.previousElementSibling;
			if (previous) {
				const box = previous.getBoundingClientRect();
				return isRtl ? box.left - own.right : own.left - box.right;
			}

			node = node.parentElement;
		}

		const bounds = frame.getBoundingClientRect();

		return isRtl ? bounds.right - own.right : own.left - bounds.left;
	}

	function measureFreeWidthClosed(element: HTMLElement, isRtl: boolean): number {
		if (!volume || placement === 'top') return measureFreeWidth(element, isRtl);

		const { width, transition } = volume.style;

		volume.style.transition = 'none';
		volume.style.width = '0px';
		const free = measureFreeWidth(element, isRtl);
		volume.style.width = width;
		volume.style.transition = transition;

		return free;
	}

	function choosePlacement(event: Event): void {
		const sound = event.currentTarget as HTMLElement;
		const isRtl = getComputedStyle(sound).direction === 'rtl';
		const free = measureFreeWidthClosed(sound, isRtl);
		const needed = measureNeededWidth(sound);

		placement = free < needed ? 'top' : 'inline';
	}

	function handleInput(event: Event): void {
		const input = event.currentTarget as HTMLInputElement;

		player.setVolume(Number(input.value));
	}
</script>

<div
	class={['sound', className]}
	data-placement={placement}
	onpointerenter={choosePlacement}
	onfocusin={choosePlacement}
	{...rest}
>
	<VideoControl
		aria-label={text.mute}
		data-volume={player.volumeLevel}
		aria-pressed={player.volumeLevel === 'muted'}
		onclick={() => player.toggleMute()}
	>
		<svg viewBox="0 0 24 24" aria-hidden="true">
			<path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor" />
			{#if player.volumeLevel === 'muted'}
				<path d="m16 9 5 6m0-6-5 6" stroke="currentColor" stroke-width="2" fill="none" />
			{:else}
				<path d="M16 9a4 4 0 0 1 0 6" stroke="currentColor" stroke-width="2" fill="none" />
				{#if player.volumeLevel === 'high'}
					<path d="M18.5 6a8 8 0 0 1 0 12" stroke="currentColor" stroke-width="2" fill="none" />
				{/if}
			{/if}
		</svg>
	</VideoControl>

	<div bind:this={volume} class="volume">
		<VideoRange
			aria-label={text.volume}
			aria-valuetext={`${Math.round(player.shownVolume * 100)}%`}
			min={0}
			max={1}
			step={0.05}
			vertical={placement === 'top'}
			value={player.shownVolume}
			oninput={handleInput}
		/>
	</div>
</div>

<style>
	@layer bd.components {
		.sound {
			position: relative;
			display: flex;
			flex-direction: row-reverse;
			align-items: center;
			border-radius: var(--radius);
			pointer-events: auto;
		}

		.sound:hover {
			background-color: var(--video-controls-hover-bg);
		}

		.sound :global(.control:hover) {
			background-color: transparent;
		}

		.volume {
			display: flex;
			align-items: center;
			overflow: hidden;
			width: 0;
			opacity: 0;
			transition:
				width var(--duration-state),
				opacity var(--duration-state);
		}

		.volume :global(.box) {
			flex: none;
			box-sizing: border-box;
			width: calc(100% - var(--video-progress-thumb-size));
			margin-inline: calc(var(--video-progress-thumb-size) / 2);
		}

		.volume :global(.range)::-webkit-slider-thumb {
			opacity: 1;
		}

		.volume :global(.range)::-moz-range-thumb {
			opacity: 1;
		}

		.sound:hover .volume,
		.sound:has(:global(:focus-visible)) .volume {
			width: var(--video-volume-width);
			opacity: 1;
		}

		.sound[data-placement='top'] .volume {
			position: absolute;
			inset-block-end: 100%;
			inset-inline: 0;
			box-sizing: border-box;
			overflow: visible;
			width: fit-content;
			height: calc(var(--video-volume-width) + 2 * var(--video-controls-padding));
			margin-inline: auto;
			padding: var(--video-controls-padding);
			border-start-start-radius: var(--radius);
			border-start-end-radius: var(--radius);
			background-color: var(--video-controls-hover-bg);
			opacity: 0;
			pointer-events: none;
		}

		.sound[data-placement='top'] .volume :global(.box) {
			width: var(--video-progress-hit);
			height: 100%;
			margin: 0;
		}

		.sound[data-placement='top']:hover {
			border-start-start-radius: 0;
			border-start-end-radius: 0;
		}

		.sound[data-placement='top']:hover .volume,
		.sound[data-placement='top']:has(:global(:focus-visible)) .volume {
			width: fit-content;
			opacity: 1;
			pointer-events: auto;
		}
	}
</style>
