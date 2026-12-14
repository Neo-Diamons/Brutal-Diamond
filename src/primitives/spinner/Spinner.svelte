<script lang="ts" module>
	import type { HTMLAttributes } from 'svelte/elements';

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
	 * <Button disabled><Spinner size="sm" label="Saving" /> Saving</Button>
	 * <Spinner size="lg" label="Loading the report" />
	 * ```
	 */
	export type SpinnerProps = Omit<HTMLAttributes<HTMLSpanElement>, 'children'> & {
		/** Size of the spinner; `'sm'` is as tall as a line of text. Defaults to `'md'`. */
		size?: SpinnerSize;
		/** Accessible name announced to assistive technology. Defaults to `'Loading'`. */
		label?: string;
	};
</script>

<script lang="ts">
	let { size = 'md', label = 'Loading', class: className, ...rest }: SpinnerProps = $props();
</script>

<span role="status" aria-label={label} class={['spinner', size, className]} {...rest}></span>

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
				animation-duration: calc(var(--duration-spinner) * 4);
			}
		}

		@keyframes -global-spinner-rotate {
			to {
				transform: rotate(360deg);
			}
		}
	}
</style>
