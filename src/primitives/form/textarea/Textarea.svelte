<script lang="ts" module>
	import type { HTMLTextareaAttributes } from 'svelte/elements';

	/**
	 * Props of `Textarea`, a labelled multi-line field. Also accepts any `<textarea>` attribute.
	 *
	 * @example
	 * ```svelte
	 * <script lang="ts">
	 * 	import { Textarea } from 'brutal-diamond';
	 *
	 * 	let message = $state('');
	 * <\/script>
	 *
	 * <Textarea label="Message" rows={6} bind:value={message} />
	 * ```
	 */
	export type TextareaProps = HTMLTextareaAttributes & {
		/** Text of the label shown above the textarea. */
		label?: string;
		/** Number of visible text lines. Defaults to `4`. Height never exceeds `--textarea-max-height`. */
		rows?: number;
	};
</script>

<script lang="ts">
	import { Label } from '#lib/primitives/typography';

	let {
		label,
		id,
		required,
		rows = 4,
		value = $bindable(),
		class: className,
		...rest
	}: TextareaProps = $props();

	const generatedId = $props.id();
	const inputId = $derived(id?.trim() || generatedId);
</script>

<div class="field-group">
	{#if label}
		<Label for={inputId} required={!!required}>{label}</Label>
	{/if}
	<textarea
		id={inputId}
		data-part="field"
		class={['input', className]}
		bind:value
		{required}
		{rows}
		{...rest}></textarea>
</div>

<style>
	@layer bd.components {
		.field-group {
			display: flex;
			flex-direction: column;
			width: 100%;
			gap: var(--gap-xs);
		}

		.input {
			width: 100%;
			max-width: 100%;
			min-height: var(
				--textarea-min-height,
				calc(1lh + 2 * var(--space-5) + 2 * var(--border-width-thin))
			);
			max-height: var(--textarea-max-height);
			resize: vertical;
			margin-bottom: var(--margin-field);
			padding: var(--padding-control);

			font: var(--font-field);

			color: var(--color-ink);
			background-color: var(--field-bg, var(--bg-main));
			--color-ink: var(--color-on-surface);
			--color-ink-inverse: var(--color-on-surface-inverse);
			--color-muted: var(--color-on-surface-muted);

			border: var(--field-border, var(--border-thin));
			border-radius: var(--field-radius, var(--radius));
			box-shadow: var(--field-shadow, var(--shadow-flat));

			outline: var(--outline-hidden);
			transition:
				transform var(--duration-press) ease,
				box-shadow var(--duration-press) ease;
		}

		.input:hover:not(:disabled) {
			transform: translate(var(--offset-hover), var(--offset-hover));
			box-shadow: var(--shadow-hover);
		}

		.input:focus:not(:disabled, [aria-invalid='true']) {
			border-color: var(--color-border-focus, var(--color-line));
		}
		.input:focus:not(:disabled) {
			transform: translate(var(--offset-hover), var(--offset-hover));
			box-shadow: var(--shadow-focus);
		}

		.input[aria-invalid='true'] {
			border-color: var(--color-border-invalid);
		}

		.input[aria-invalid='true']:focus:not(:disabled) {
			box-shadow: var(--shadow-focus-destructive);
		}

		.input:disabled {
			opacity: var(--disabled-opacity, 1);
			background-color: var(--field-disabled-bg, var(--bg-disabled));
			color: var(--field-disabled-fg, var(--color-disabled));
			border-color: var(--field-disabled-border-color, var(--color-border-disabled));
			box-shadow: var(--shadow-none);
			cursor: not-allowed;
		}

		.input::placeholder {
			color: var(--color-muted);
			font-weight: var(--font-weight-regular);
		}
	}
</style>
