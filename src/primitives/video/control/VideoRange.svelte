<script lang="ts" module>
	import type { HTMLInputAttributes } from 'svelte/elements';

	/** Props of `VideoRange`, the thin range input of the video controls. */
	export type VideoRangeProps = Omit<HTMLInputAttributes, 'type' | 'value'> & {
		/** Current number. */
		value?: number;
		/** Draws the bar upright, with the lowest number at the bottom. Defaults to `false`. */
		vertical?: boolean;
	};
</script>

<script lang="ts">
	let {
		min = 0,
		max = 100,
		value = $bindable(0),
		vertical = false,
		class: className,
		style,
		...rest
	}: VideoRangeProps = $props();

	const low = $derived(Number(min));
	const span = $derived(Number(max) - low);
	const ratio = $derived(span > 0 ? (value - low) / span : 0);
	const rangeStyle = $derived([`--bd-ratio: ${ratio}`, style].filter(Boolean).join('; '));
</script>

<div class={['box', { vertical }, className]}>
	<input
		type="range"
		class={['range', { vertical }]}
		style={rangeStyle}
		{min}
		{max}
		bind:value
		{...rest}
	/>
</div>

<style>
	@layer bd.components {
		.box {
			--bd-height: var(--video-progress-height);

			height: var(--video-progress-hit);
		}

		.box.vertical {
			width: var(--video-progress-hit);
			height: 100%;
		}

		.box:hover:not(:has(:disabled)),
		.box:has(:focus-visible) {
			--bd-height: var(--video-progress-hover-height);
		}

		.range {
			--bd-fill: calc(100% * var(--bd-ratio, 0));
			--bd-direction: to right;

			appearance: none;
			display: block;
			width: 100%;
			height: 100%;
			margin: 0;
			padding: 0;
			background: transparent;
			color: inherit;
			cursor: pointer;
		}

		.range:dir(rtl) {
			--bd-direction: to left;
		}

		.range.vertical {
			--bd-direction: to top;

			writing-mode: vertical-lr;
			direction: rtl;
		}

		.range.vertical:dir(rtl) {
			--bd-direction: to top;
		}

		.range:disabled {
			cursor: default;
		}

		.range::-webkit-slider-runnable-track {
			block-size: var(--bd-height);
			background: linear-gradient(
				var(--bd-direction),
				var(--video-progress-fill-bg) var(--bd-fill),
				var(--video-progress-bg) var(--bd-fill)
			);
		}

		.range::-moz-range-track {
			block-size: var(--bd-height);
			background: linear-gradient(
				var(--bd-direction),
				var(--video-progress-fill-bg) var(--bd-fill),
				var(--video-progress-bg) var(--bd-fill)
			);
		}

		.range::-webkit-slider-thumb {
			appearance: none;
			box-sizing: border-box;
			width: var(--video-progress-thumb-size);
			height: var(--video-progress-thumb-size);
			margin-block-start: calc((var(--bd-height) - var(--video-progress-thumb-size)) / 2);
			border: none;
			border-radius: var(--radius);
			background: var(--video-progress-thumb-bg);
			opacity: 0;
		}

		.range::-moz-range-thumb {
			box-sizing: border-box;
			width: var(--video-progress-thumb-size);
			height: var(--video-progress-thumb-size);
			border: none;
			border-radius: var(--radius);
			background: var(--video-progress-thumb-bg);
			opacity: 0;
		}

		.box:hover:not(:has(:disabled)) .range::-webkit-slider-thumb,
		.range:focus-visible::-webkit-slider-thumb {
			opacity: 1;
		}

		.box:hover:not(:has(:disabled)) .range::-moz-range-thumb,
		.range:focus-visible::-moz-range-thumb {
			opacity: 1;
		}

		.range:focus-visible {
			outline: var(--outline-focus);
			outline-offset: var(--outline-focus-offset);
		}
	}
</style>
