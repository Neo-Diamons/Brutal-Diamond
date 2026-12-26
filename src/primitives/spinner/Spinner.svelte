<script lang="ts" module>
	import type { HTMLAttributes } from 'svelte/elements';
	import type { SpinnerMessages } from '#lib/utils/i18n/messages.svelte';

	/** Size of a spinner. */
	export type SpinnerSize = 'sm' | 'md' | 'lg';

	/**
	 * Props of `Spinner`, a ring that turns while something loads. Also accepts any `<span>`
	 * attribute.
	 *
	 * Use it when the duration is unknown and no bar fits. The `'sm'` size follows the font size, so
	 * it fits inside a button or next to a line of text.
	 * Inside a disabled element, the ring is muted.
	 *
	 * @example
	 * ```svelte
	 * <script lang="ts">
	 * 	import { Button, Spinner } from 'brutal-diamond';
	 * <\/script>
	 *
	 * <Button disabled><Spinner size="sm" messages={{ label: 'Saving' }} /> Saving</Button>
	 * <Spinner size="lg" showLabel messages={{ label: 'Loading the report' }} />
	 * ```
	 */
	export type SpinnerProps = Omit<HTMLAttributes<HTMLSpanElement>, 'children'> & {
		/** Size of the spinner; `'sm'` is as tall as a line of text. Defaults to `'md'`. */
		size?: SpinnerSize;
		/** Shows the label below the ring. Defaults to `false`. */
		showLabel?: boolean;
		/** Texts of the component, to translate or reword. */
		messages?: Partial<SpinnerMessages>;
	};
</script>

<script lang="ts">
	import { resolveMessages } from '#lib/utils/i18n/messages.svelte';
	let {
		size = 'md',
		showLabel = false,
		messages,
		class: className,
		...rest
	}: SpinnerProps = $props();

	const text = $derived(
		resolveMessages<SpinnerMessages>('spinner', { label: 'Loading' }, messages)
	);
</script>

<span
	role="status"
	aria-label={text.label}
	class={[showLabel ? 'labelled' : 'spinner', size, className]}
	{...rest}
>
	{#if showLabel}
		<span class="spinner" aria-hidden="true"></span>
		<span>{text.label}</span>
	{/if}
</span>

<style>
	@layer bd.components {
		.sm {
			--spinner-size: var(--spinner-size-sm);
		}

		.md {
			--spinner-size: var(--spinner-size-md);
		}

		.lg {
			--spinner-size: var(--spinner-size-lg);
		}

		.labelled {
			display: inline-flex;
			flex-direction: column;
			align-items: center;
			gap: var(--gap-sm);
			vertical-align: middle;
			text-align: center;
		}

		.spinner {
			display: inline-block;
			flex-shrink: 0;
			box-sizing: border-box;
			vertical-align: middle;
			width: var(--spinner-size);
			height: var(--spinner-size);
			border: max(var(--border-width-md), calc(var(--spinner-size) * var(--spinner-thickness)))
				solid var(--spinner-track);
			border-top-color: var(--spinner-color);
			border-radius: 50%;
			animation: var(--spinner-animation);
		}

		:global(:is(:disabled, [aria-disabled='true'])) .spinner {
			border-top-color: var(--spinner-disabled-color);
		}

		@media (prefers-reduced-motion: reduce) {
			.spinner {
				animation-duration: calc(var(--spinner-duration) * 4);
			}
		}

		@keyframes -global-spinner-rotate {
			to {
				transform: rotate(360deg);
			}
		}
	}
</style>
