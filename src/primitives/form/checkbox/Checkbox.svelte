<script lang="ts" module>
	import type { HTMLInputAttributes } from 'svelte/elements';

	/**
	 * Props of `Checkbox`, a labelled on/off choice. Also accepts any `<input>` attribute.
	 *
	 * @example
	 * ```svelte
	 * <script lang="ts">
	 * 	import { Checkbox } from 'brutal-diamond';
	 *
	 * 	let accepted = $state(false);
	 * <\/script>
	 *
	 * <Checkbox label="Accept the terms" required bind:checked={accepted} />
	 * ```
	 */
	export type CheckboxProps = Omit<HTMLInputAttributes, 'type'> & {
		/** Text shown next to the box. */
		label?: string;
		/** Shows the mixed state, for a parent of partially selected options. Defaults to `false`. */
		indeterminate?: boolean;
	};
</script>

<script lang="ts">
	import { Label } from '#lib/primitives/typography';

	let {
		label,
		id,
		required,
		checked = $bindable(),
		indeterminate = $bindable(),
		class: className,
		onchange,
		...rest
	}: CheckboxProps = $props();

	const generatedId = $props.id();
	const inputId = $derived(id?.trim() || generatedId);

	function handleChange(event: Event & { currentTarget: HTMLInputElement }): void {
		indeterminate = false;
		onchange?.(event);
	}
</script>

<div class="field">
	<input
		id={inputId}
		type="checkbox"
		data-part="checkbox"
		class={['box', className]}
		bind:checked
		bind:indeterminate
		onchange={handleChange}
		aria-checked={indeterminate ? 'mixed' : (checked ?? false)}
		{required}
		{...rest}
	/>
	{#if label}
		<Label for={inputId} required={!!required}>{label}</Label>
	{/if}
</div>

<style>
	@layer bd.components {
		.field {
			display: inline-flex;
			align-items: center;
			gap: var(--gap-sm);
			margin-bottom: var(--margin-field);
		}

		.field :global(label) {
			text-box: trim-both cap alphabetic;
			cursor: pointer;
		}

		.box {
			appearance: none;
			position: relative;
			flex: none;
			width: var(--checkbox-size);
			height: var(--checkbox-size);
			margin: 0;

			color: var(--color-on-primary, var(--color-on-accent));
			background-color: var(--checkbox-bg, var(--bg-main));

			border: var(--checkbox-border, var(--border-md));
			border-radius: var(--checkbox-radius, var(--radius));
			box-shadow: var(--shadow-control);

			cursor: pointer;
			transition:
				transform var(--duration-press) ease,
				box-shadow var(--duration-press) ease,
				background-color var(--duration-state) ease;
		}

		.box::after {
			content: '';
			position: absolute;
			inset: 0;
			background-color: currentColor;
			opacity: 0;
			transform: scale(0.4);
			transition:
				opacity var(--duration-state) ease,
				transform var(--duration-state) var(--ease-pop);
		}

		.box[aria-checked='true'],
		.box[aria-checked='mixed'] {
			background-color: var(--bg-primary);
		}

		.box[aria-checked='true'],
		.box[aria-checked='mixed'] {
			border-color: var(--checkbox-checked-border-color, var(--color-line));
		}

		.box[aria-checked='true']::after {
			opacity: 1;
			transform: none;
			clip-path: var(
				--checkbox-mark,
				polygon(14% 52%, 26% 40%, 42% 56%, 74% 22%, 86% 34%, 42% 80%)
			);
		}

		.box[aria-checked='mixed']::after {
			opacity: 1;
			transform: none;
			clip-path: polygon(18% 42%, 82% 42%, 82% 58%, 18% 58%);
		}

		.box:hover:not(:disabled) {
			transform: translate(var(--offset-hover), var(--offset-hover));
			box-shadow: var(--shadow-hover);
		}

		.box:focus-visible:not(:disabled, [aria-invalid='true']) {
			border-color: var(--color-border-focus, var(--color-line));
		}
		.box:focus-visible:not(:disabled) {
			outline: var(--outline-hidden);
			transform: translate(var(--offset-hover), var(--offset-hover));
			box-shadow: var(--shadow-focus);
		}

		.box:active:not(:disabled) {
			transform: translate(var(--offset-press-sm), var(--offset-press-sm));
			box-shadow: var(--shadow-pressed);
		}

		.box[aria-invalid='true'] {
			border-color: var(--color-border-invalid);
		}

		.box[aria-invalid='true']:focus-visible:not(:disabled) {
			box-shadow: var(--shadow-focus-destructive);
		}

		.box:disabled {
			opacity: var(--disabled-opacity, 1);
			background-color: var(--checkbox-disabled-bg, var(--bg-disabled));
			color: var(--checkbox-disabled-fg, var(--color-disabled));
			border-color: var(--checkbox-disabled-border-color, var(--color-border-disabled));
			box-shadow: var(--shadow-none);
			cursor: not-allowed;
		}

		.box:is([aria-checked='true'], [aria-checked='mixed']):disabled {
			background-color: var(--checkbox-disabled-checked-bg, var(--bg-disabled));
			color: var(--checkbox-disabled-checked-fg, var(--color-disabled));
			border-color: var(--checkbox-disabled-checked-bg, var(--color-border-disabled));
		}
	}
</style>
