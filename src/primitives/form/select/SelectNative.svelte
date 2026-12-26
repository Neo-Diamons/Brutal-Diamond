<script lang="ts" module>
	import type { HTMLSelectAttributes } from 'svelte/elements';

	/** One choice of a `Select`. */
	export type SelectOption = {
		/** Value bound to the select when this option is chosen. Unique within the list. */
		value: string;
		/** Text shown to the user. */
		label: string;
		/** Prevents choosing this option. */
		disabled?: boolean;
	};

	/** A titled set of choices, rendered as an `<optgroup>`. */
	export type SelectOptionGroup = {
		/** Title of the group. */
		label: string;
		/** Choices of the group. */
		options: SelectOption[];
		/** Prevents choosing any option of the group. */
		disabled?: boolean;
	};

	/** Props of the native `<select>` that `Select.Root` renders when given `options`. */
	export type SelectNativeProps = Omit<HTMLSelectAttributes, 'children'> & {
		/** Text of the label shown above the select. */
		label?: string;
		/** Choices offered by the select, optionally grouped. */
		options: (SelectOption | SelectOptionGroup)[];
	};
</script>

<script lang="ts">
	import { Label } from '#lib/primitives/typography';

	let {
		label,
		id,
		required,
		options,
		value = $bindable(),
		class: className,
		...rest
	}: SelectNativeProps = $props();

	const selectId = $derived(id as string);
</script>

<div class="field-group">
	{#if label}
		<Label for={selectId} required={!!required}>{label}</Label>
	{/if}
	<div class="control">
		<select
			id={selectId}
			data-part="field"
			class={['select', className]}
			bind:value
			{required}
			{...rest}
		>
			{#each options as entry (('options' in entry ? 'group:' : 'option:') + ('options' in entry ? entry.label : entry.value))}
				{#if 'options' in entry}
					<optgroup label={entry.label} disabled={entry.disabled}>
						{#each entry.options as option (option.value)}
							<option value={option.value} disabled={option.disabled}>{option.label}</option>
						{/each}
					</optgroup>
				{:else}
					<option value={entry.value} disabled={entry.disabled}>{entry.label}</option>
				{/if}
			{/each}
		</select>
	</div>
</div>

<style>
	@layer bd.components {
		.field-group {
			display: flex;
			flex-direction: column;
			width: 100%;
			max-inline-size: var(--select-max-width);
			gap: var(--gap-xs);
		}

		.control {
			position: relative;
			display: flex;
			--color-ink: var(--color-on-surface);
			--color-ink-inverse: var(--color-on-surface-inverse);
			--color-muted: var(--color-on-surface-muted);
			margin-bottom: var(--margin-field);
		}

		.control::after {
			content: '';
			position: absolute;
			top: 50%;
			inset-inline-end: var(--space-5);
			translate: 0 -50%;
			inline-size: var(--select-chevron-size, auto);
			block-size: var(--select-chevron-size, auto);
			border-inline: var(--select-chevron-border-inline, var(--space-3) solid transparent);
			border-top: var(--select-chevron-border-block, var(--space-3) solid var(--color-ink));
			background: var(--select-chevron-color, none);
			mask: var(--select-chevron-mask, none);
			pointer-events: none;
		}

		.select {
			appearance: none;
			width: 100%;
			padding: var(--padding-control);
			padding-inline-end: calc(var(--space-5) + 3 * var(--space-3));

			font: var(--font-field);

			color: var(--color-ink);
			background-color: var(--field-bg, var(--bg-main));

			border: var(--field-border, var(--border-thin));
			border-radius: var(--field-radius, var(--radius));
			box-shadow: var(--field-shadow, var(--shadow-flat));

			outline: var(--outline-hidden);
			cursor: pointer;
			transition:
				transform var(--duration-press) ease,
				box-shadow var(--duration-press) ease;
		}

		.select:hover:not(:disabled) {
			transform: translate(var(--offset-hover), var(--offset-hover));
			box-shadow: var(--shadow-hover);
		}

		.select:focus:not(:disabled, [aria-invalid='true']) {
			border-color: var(--color-border-focus, var(--color-line));
		}
		.select:focus:not(:disabled) {
			transform: translate(var(--offset-hover), var(--offset-hover));
			box-shadow: var(--shadow-focus);
		}

		.select[aria-invalid='true'] {
			border-color: var(--color-border-invalid);
		}

		.select[aria-invalid='true']:focus:not(:disabled) {
			box-shadow: var(--shadow-focus-destructive);
		}

		.select:disabled {
			opacity: var(--disabled-opacity, 1);
			background-color: var(--field-disabled-bg, var(--bg-disabled));
			color: var(--field-disabled-fg, var(--color-disabled));
			border-color: var(--field-disabled-border-color, var(--color-border-disabled));
			box-shadow: var(--shadow-none);
			cursor: not-allowed;
		}

		.control:has(.select:disabled)::after {
			border-top-color: var(--color-disabled);
		}
	}
</style>
