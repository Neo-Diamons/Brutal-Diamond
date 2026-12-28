<script lang="ts" module>
	import type { HTMLAttributes } from 'svelte/elements';

	/**
	 * Props of `Progress`, a bar showing how far a task has come. Also accepts any `<div>` attribute.
	 *
	 * Leave `value` out when the duration is unknown: the bar then animates until the task ends.
	 *
	 * @example
	 * ```svelte
	 * <script lang="ts">
	 * 	import { Progress } from 'brutal-diamond';
	 *
	 * 	let uploaded = $state(40);
	 * <\/script>
	 *
	 * <Progress label="Upload" showValue value={uploaded} />
	 * <Progress label="Syncing" />
	 * ```
	 */
	export type ProgressProps = Omit<HTMLAttributes<HTMLDivElement>, 'children'> & {
		/** Current amount of work done, between `0` and `max`. Leave it out, or pass `NaN`, for an indeterminate bar. */
		value?: number;
		/** Amount of work that means the task is complete. Defaults to `100`. */
		max?: number;
		/** Text shown above the bar and used as its accessible name. */
		label?: string;
		/** Shows the percentage next to the label. Only used with a `value`. Defaults to `false`. */
		showValue?: boolean;
	};
</script>

<script lang="ts">
	let {
		value,
		max = 100,
		label,
		showValue = false,
		id,
		style,
		class: className,
		...rest
	}: ProgressProps = $props();

	const generatedId = $props.id();
	const labelId = $derived(`${id?.trim() || generatedId}-label`);
	const isIndeterminate = $derived(value === undefined || Number.isNaN(value));
	const total = $derived(max > 0 ? max : 100);
	const current = $derived(Math.min(Math.max(value ?? 0, 0), total));
	const ratio = $derived(current / total);
	const percent = $derived(Math.round(ratio * 100));
	const barStyle = $derived([`--bd-ratio: ${ratio}`, style].filter(Boolean).join('; '));
</script>

<div class="progress">
	{#if label || (showValue && !isIndeterminate)}
		<div class="head">
			{#if label}
				<span id={labelId} class="label">{label}</span>
			{/if}
			{#if showValue && !isIndeterminate}
				<span class="value" aria-hidden="true">{`${percent}%`}</span>
			{/if}
		</div>
	{/if}
	<div
		role="progressbar"
		data-part="progress"
		class={['bar', className, { indeterminate: isIndeterminate }]}
		style={barStyle}
		aria-labelledby={label ? labelId : undefined}
		aria-valuemin={isIndeterminate ? undefined : 0}
		aria-valuemax={isIndeterminate ? undefined : total}
		aria-valuenow={isIndeterminate ? undefined : current}
		{id}
		{...rest}
	>
		<div class="fill"></div>
	</div>
</div>

<style>
	@layer bd.components {
		.progress {
			display: flex;
			flex-direction: column;
			gap: var(--gap-xs);
		}

		.head {
			display: flex;
			align-items: center;
			justify-content: space-between;
			gap: var(--gap-sm);
		}

		.label {
			font: var(--font-label);
			letter-spacing: var(--tracking-wide);
			text-transform: var(--text-transform);
			color: var(--color-ink);
		}

		.value {
			font: var(--font-body);
			line-height: 1;
			color: var(--color-ink);
		}

		.progress:has(> :global([data-skeleton])) .value {
			visibility: hidden;
		}

		.bar {
			box-sizing: border-box;
			width: 100%;
			height: var(--progress-height);
			overflow: hidden;
			background: var(--progress-track-bg);
			border: var(--progress-border);
			border-radius: var(--progress-radius, var(--radius));
			box-shadow: var(--progress-shadow);
		}

		.fill {
			width: calc(var(--bd-ratio, 0) * 100%);
			height: 100%;
			background-color: var(--progress-fill-bg);
			background-image: var(--progress-pattern);
			background-size: var(--progress-pattern-size) var(--progress-pattern-size);
			transition: width var(--duration-state) ease-out;
		}

		.indeterminate .fill {
			width: var(--progress-indeterminate-width);
			animation: var(--progress-animation);
		}

		.indeterminate .fill:dir(rtl) {
			animation-name: progress-slide-rtl;
		}

		@media (prefers-reduced-motion: reduce) {
			.indeterminate .fill {
				width: 100%;
				animation: none;
			}
		}

		@keyframes -global-progress-slide {
			from {
				transform: translateX(-100%);
			}
			to {
				transform: translateX(250%);
			}
		}

		@keyframes -global-progress-slide-rtl {
			from {
				transform: translateX(100%);
			}
			to {
				transform: translateX(-250%);
			}
		}
	}
</style>
