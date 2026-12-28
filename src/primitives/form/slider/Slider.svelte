<script lang="ts" module>
	import type { HTMLInputAttributes } from 'svelte/elements';

	/**
	 * Props of `Slider`, a labelled control to pick a number by dragging a thumb along a track. Also
	 * accepts any `<input>` attribute except `type`.
	 *
	 * @example
	 * ```svelte
	 * <script lang="ts">
	 * 	import { Slider } from 'brutal-diamond';
	 *
	 * 	let volume = $state(40);
	 * <\/script>
	 *
	 * <Slider label="Volume" min={0} max={100} showValue bind:value={volume} />
	 * <Slider label="Opacity" min={0} max={1} step={0.1} />
	 * ```
	 */
	export type SliderProps = Omit<HTMLInputAttributes, 'type' | 'value'> & {
		/** Text of the label shown above the slider. */
		label?: string;
		/** Current number. Defaults to the middle of the range. */
		value?: number;
		/** Shows the current number next to the label. Defaults to `false`. */
		showValue?: boolean;
	};
</script>

<script lang="ts">
	import { Label } from '#lib/primitives/typography';

	let {
		label,
		showValue = false,
		id,
		min = 0,
		max = 100,
		step = 1,
		value = $bindable(),
		style,
		class: className,
		...rest
	}: SliderProps = $props();

	const generatedId = $props.id();
	const inputId = $derived(id?.trim() || generatedId);

	const low = $derived(Number(min));
	const high = $derived(Number(max));
	const middle = $derived(low + (high - low) / 2);
	const requested = $derived(value === undefined || Number.isNaN(value) ? middle : value);
	const current = $derived(Math.max(low, Math.min(requested, high)));
	const span = $derived(high - low);
	const ratio = $derived(span > 0 ? (current - low) / span : 0);
	const fillStyle = $derived([`--bd-ratio: ${ratio}`, style].filter(Boolean).join('; '));
</script>

<div class="field">
	{#if label || showValue}
		<div class="head">
			{#if label}
				<Label for={inputId}>{label}</Label>
			{/if}
			{#if showValue}
				<span class="value" dir="ltr" aria-hidden="true">{current}</span>
			{/if}
		</div>
	{/if}
	<input
		id={inputId}
		type="range"
		data-part="slider"
		class={['slider', className]}
		style={fillStyle}
		{min}
		{max}
		{step}
		bind:value
		{...rest}
	/>
</div>

<style>
	@layer bd.components {
		.field {
			display: flex;
			flex-direction: column;
			gap: var(--gap-xs);
			margin-bottom: var(--margin-field);
		}

		.head {
			display: flex;
			align-items: center;
			justify-content: space-between;
			gap: var(--gap-sm);
		}

		.value {
			font: var(--font-body);
			line-height: 1;
			color: var(--color-ink);
		}

		.field:has(> :global([data-skeleton])) .value {
			visibility: hidden;
		}

		.slider {
			--bd-slider-fill: calc(
				var(--slider-thumb-size) / 2 + (100% - var(--slider-thumb-size)) * var(--bd-ratio, 0.5)
			);

			appearance: none;
			width: 100%;
			height: var(--slider-thumb-size);
			margin: 0;
			padding: 0;
			background: transparent;
			cursor: pointer;
			--slider-direction: to right;
		}

		.slider:dir(rtl) {
			--slider-direction: to left;
		}

		.slider::-webkit-slider-runnable-track {
			height: var(--slider-track-height);
			background: linear-gradient(
				var(--slider-direction),
				var(--slider-fill-bg) var(--bd-slider-fill),
				var(--slider-track-bg) var(--bd-slider-fill)
			);
			border: var(--slider-track-border, var(--border-md));
			border-radius: var(--slider-radius, var(--radius));
		}

		.slider::-moz-range-track {
			height: var(--slider-track-height);
			background: linear-gradient(
				var(--slider-direction),
				var(--slider-fill-bg) var(--bd-slider-fill),
				var(--slider-track-bg) var(--bd-slider-fill)
			);
			border: var(--slider-track-border, var(--border-md));
			border-radius: var(--slider-radius, var(--radius));
			box-sizing: border-box;
		}

		.slider::-webkit-slider-thumb {
			appearance: none;
			box-sizing: border-box;
			width: var(--slider-thumb-size);
			height: var(--slider-thumb-size);
			margin-top: calc((var(--slider-track-height) - var(--slider-thumb-size)) / 2);
			background: var(--slider-thumb-bg);
			border: var(--slider-thumb-border, var(--border-md));
			border-radius: var(--slider-radius, var(--radius));
			box-shadow: var(--shadow-control);
		}

		.slider::-moz-range-thumb {
			box-sizing: border-box;
			width: var(--slider-thumb-size);
			height: var(--slider-thumb-size);
			background: var(--slider-thumb-bg);
			border: var(--slider-thumb-border, var(--border-md));
			border-radius: var(--slider-radius, var(--radius));
			box-shadow: var(--shadow-control);
		}

		.slider:hover:not(:disabled)::-webkit-slider-thumb {
			box-shadow: var(--shadow-hover);
		}

		.slider:hover:not(:disabled)::-moz-range-thumb {
			box-shadow: var(--shadow-hover);
		}

		.slider:focus-visible:not(:disabled) {
			outline: var(--outline-hidden);
		}

		.slider:focus-visible:not(:disabled)::-webkit-slider-thumb {
			box-shadow: var(--shadow-focus);
		}

		.slider:focus-visible:not(:disabled)::-moz-range-thumb {
			box-shadow: var(--shadow-focus);
		}

		.slider:active:not(:disabled)::-webkit-slider-thumb {
			box-shadow: var(--shadow-pressed);
		}

		.slider:active:not(:disabled)::-moz-range-thumb {
			box-shadow: var(--shadow-pressed);
		}

		.slider[aria-invalid='true'] {
			--slider-fill-bg: var(--bg-destructive);
		}

		.slider[aria-invalid='true']::-webkit-slider-runnable-track,
		.slider[aria-invalid='true']::-webkit-slider-thumb {
			border-color: var(--color-border-invalid);
		}

		.slider[aria-invalid='true']::-moz-range-track,
		.slider[aria-invalid='true']::-moz-range-thumb {
			border-color: var(--color-border-invalid);
		}

		.slider[aria-invalid='true']:focus-visible:not(:disabled)::-webkit-slider-thumb {
			box-shadow: var(--shadow-focus-destructive);
		}

		.slider[aria-invalid='true']:focus-visible:not(:disabled)::-moz-range-thumb {
			box-shadow: var(--shadow-focus-destructive);
		}

		.slider:disabled {
			opacity: var(--disabled-opacity, 1);
			cursor: not-allowed;
		}

		.slider:disabled::-webkit-slider-runnable-track {
			background: var(--slider-disabled-bg, var(--bg-disabled));
			border-color: var(--slider-disabled-border-color, var(--color-border-disabled));
		}

		.slider:disabled::-moz-range-track {
			background: var(--slider-disabled-bg, var(--bg-disabled));
			border-color: var(--slider-disabled-border-color, var(--color-border-disabled));
		}

		.slider:disabled::-webkit-slider-thumb {
			background: var(--slider-disabled-bg, var(--bg-disabled));
			border-color: var(--slider-disabled-border-color, var(--color-border-disabled));
			box-shadow: var(--shadow-none);
		}

		.slider:disabled::-moz-range-thumb {
			background: var(--slider-disabled-bg, var(--bg-disabled));
			border-color: var(--slider-disabled-border-color, var(--color-border-disabled));
			box-shadow: var(--shadow-none);
		}
	}
</style>
