<script lang="ts" module>
	/**
	 * Props of `VideoMenu.Slider`, a line of the settings menu of `Video` to pick a number by
	 * dragging a thumb, with its current value shown next to the label.
	 *
	 * @example
	 * ```svelte
	 * <script lang="ts">
	 * 	import { Video, VideoMenu } from 'brutal-diamond';
	 *
	 * 	let brightness = $state(1);
	 * 	let zoom = $state(1);
	 * <\/script>
	 *
	 * <Video src="/demo.mp4" style={`filter: brightness(${brightness})`} aria-label="Demo">
	 * 	{#snippet settings()}
	 * 		<VideoMenu.Slider
	 * 			label="Brightness"
	 * 			min={0.5}
	 * 			max={1.5}
	 * 			step={0.05}
	 * 			format={(value) => `${Math.round(value * 100)}%`}
	 * 			marks={[0.5, 1, 1.5]}
	 * 			bind:value={brightness}
	 * 		/>
	 * 		<VideoMenu.Slider
	 * 			label="Zoom"
	 * 			stops={[1, 1.5, 2]}
	 * 			format={(value) => `${value}×`}
	 * 			bind:value={zoom}
	 * 		/>
	 * 	{/snippet}
	 * </Video>
	 * ```
	 */
	export type VideoMenuSliderProps = {
		/** Name of the slider, shown above it and used as its accessible name. */
		label: string;
		/** Current number. Bindable. */
		value?: number;
		/** Lowest number. Defaults to `0`. */
		min?: number;
		/** Highest number. Defaults to `1`. */
		max?: number;
		/** Distance between two numbers. Defaults to `0.05`. */
		step?: number;
		/** Turns the number into the text shown next to the label. Defaults to the number itself. */
		format?: (value: number) => string;
		/**
		 * Numbers the slider snaps to, evenly spaced and labelled under the track. Replaces `min`, `max`,
		 * `step` and `marks`.
		 */
		stops?: number[];
		/** Numbers to label under the track, as landmarks. They are information, not buttons. */
		marks?: number[];
		/** Turns a mark into its label. Defaults to `format`. */
		formatMark?: (value: number) => string;
	};
</script>

<script lang="ts">
	import { getVideoMenuPage } from './context';
	import VideoRange from '#lib/primitives/video/control/VideoRange.svelte';

	let {
		label,
		value = $bindable(0),
		min = 0,
		max = 1,
		step = 0.05,
		format = String,
		stops = [],
		marks = [],
		formatMark = format
	}: VideoMenuSliderProps = $props();

	const page = getVideoMenuPage('VideoMenu.Slider');
	const shown = $derived(format(value));
	const isStepped = $derived(stops.length > 1);
	const rangeMin = $derived(isStepped ? 0 : min);
	const rangeMax = $derived(isStepped ? stops.length - 1 : max);
	const rangeStep = $derived(isStepped ? 1 : step);
	const rangeValue = $derived(isStepped ? nearestStop(value) : value);
	const shownMarks = $derived(isStepped ? stops : marks);
	const span = $derived(rangeMax - rangeMin);

	function nearestStop(target: number): number {
		let nearest = 0;

		for (const [index, stop] of stops.entries()) {
			const isCloser = Math.abs(stop - target) < Math.abs(stops[nearest] - target);
			if (isCloser) nearest = index;
		}

		return nearest;
	}

	function ratioOf(mark: number, index: number): number {
		if (isStepped) return index / (stops.length - 1);

		return span > 0 ? (mark - min) / span : 0;
	}

	function handleInput(event: Event): void {
		const input = event.currentTarget as HTMLInputElement;
		const next = Number(input.value);

		value = isStepped ? stops[next] : next;
	}
</script>

{#if page.active}
	<div class="slider">
		<div class="head">
			<span>{label}</span>
			<span class="value"><bdi>{shown}</bdi></span>
		</div>
		<VideoRange
			data-row=""
			aria-label={label}
			aria-valuetext={shown}
			min={rangeMin}
			max={rangeMax}
			step={rangeStep}
			value={rangeValue}
			oninput={handleInput}
		/>
		{#if shownMarks.length > 0}
			<div class="marks" aria-hidden="true">
				{#each shownMarks as mark, index (mark)}
					<span class="mark" style:--bd-ratio={ratioOf(mark, index)}>
						<bdi>{formatMark(mark)}</bdi>
					</span>
				{/each}
			</div>
		{/if}
	</div>
{/if}

<style>
	@layer bd.components {
		.slider {
			display: flex;
			flex-direction: column;
			gap: var(--video-menu-gap);
			padding: var(--video-menu-item-padding);
		}

		.head {
			display: flex;
			justify-content: space-between;
			gap: var(--video-menu-gap);
			font: var(--font-field);
		}

		.value {
			opacity: 0.7;
			font-variant-numeric: tabular-nums;
		}

		.marks {
			position: relative;
			height: calc(var(--video-menu-icon-size) + var(--video-menu-gap));
			font: var(--font-field);
			font-variant-numeric: tabular-nums;
			opacity: 0.7;
		}

		.mark {
			position: absolute;
			inset-inline-start: calc(
				var(--video-progress-thumb-size) / 2 + (100% - var(--video-progress-thumb-size)) *
					var(--bd-ratio)
			);
			translate: -50% 0;
			white-space: nowrap;
		}

		.mark::before {
			content: '';
			display: block;
			width: var(--border-width-sm);
			height: var(--video-menu-gap);
			margin-inline: auto;
			background-color: currentColor;
		}

		.mark:dir(rtl) {
			translate: 50% 0;
		}

		.slider :global(.range)::-webkit-slider-thumb {
			opacity: 1;
		}

		.slider :global(.range)::-moz-range-thumb {
			opacity: 1;
		}
	}
</style>
