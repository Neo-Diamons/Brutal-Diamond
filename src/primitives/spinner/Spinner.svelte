<script lang="ts" module>
	import type { HTMLAttributes } from 'svelte/elements';
	import type { SpinnerMessages } from '#lib/utils/messages.svelte';

	/** Size of a spinner. */
	export type SpinnerSize = 'sm' | 'md' | 'lg';

	/**
	 * Props of `Spinner`, a ring that turns while something loads. Also accepts any `<span>`
	 * attribute.
	 *
	 * Use it when the duration is unknown and no bar fits. The `'sm'` size follows the font size, so
	 * it fits inside a button or next to a line of text.
	 *
	 * @example
	 * ```svelte
	 * <script lang="ts">
	 * 	import { Button, Spinner } from 'brutal-diamond';
	 * <\/script>
	 *
	 * <Button disabled><Spinner size="sm" messages={{ label: 'Saving' }} /> Saving</Button>
	 * <Spinner size="lg" messages={{ label: 'Loading the report' }} />
	 * ```
	 */
	export type SpinnerProps = Omit<HTMLAttributes<HTMLSpanElement>, 'children'> & {
		/** Size of the spinner; `'sm'` is as tall as a line of text. Defaults to `'md'`. */
		size?: SpinnerSize;
		/** Texts of the component, to translate or reword. */
		messages?: Partial<SpinnerMessages>;
	};
</script>

<script lang="ts">
	import { resolveMessages } from '#lib/utils/messages.svelte';
	let { size = 'md', messages, class: className, ...rest }: SpinnerProps = $props();

	const text = $derived(
		resolveMessages<SpinnerMessages>('spinner', { label: 'Loading' }, messages)
	);
</script>

<span role="status" aria-label={text.label} class={['spinner', size, className]} {...rest}></span>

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
