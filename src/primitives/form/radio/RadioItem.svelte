<script lang="ts" module>
	import type { HTMLInputAttributes } from 'svelte/elements';

	/**
	 * Props of `Radio.Item`, one labelled choice of a `Radio.Root`. Also accepts any `<input>`
	 * attribute but `type`, `name` and `checked`.
	 */
	export type RadioItemProps = Omit<HTMLInputAttributes, 'type' | 'name' | 'checked' | 'value'> & {
		/** Value the group takes when this item is selected. */
		value: string;
		/** Text shown next to the radio. */
		label?: string;
	};
</script>

<script lang="ts">
	import { Label } from '#lib/primitives/typography';
	import { getRadio } from './context';

	let {
		value,
		label,
		id,
		disabled,
		class: className,
		onchange,
		...rest
	}: RadioItemProps = $props();

	const radio = getRadio('Radio.Item');

	const generatedId = $props.id();
	const inputId = $derived(id?.trim() || generatedId);
	const isChecked = $derived(radio.value === value);
	const isDisabled = $derived(radio.disabled || !!disabled);

	function handleChange(event: Event & { currentTarget: HTMLInputElement }): void {
		if (isDisabled) return;
		radio.select(value);
		onchange?.(event as never);
	}
</script>

<div class="field">
	<input
		id={inputId}
		type="radio"
		data-part="radio"
		class={['mark', className]}
		name={radio.name}
		{value}
		checked={isChecked}
		aria-checked={isChecked}
		required={radio.required}
		disabled={isDisabled}
		onchange={handleChange}
		{...rest}
	/>
	{#if label}
		<Label for={inputId}>{label}</Label>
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

		.mark {
			appearance: none;
			position: relative;
			flex: none;
			width: var(--radio-size, var(--checkbox-size));
			height: var(--radio-size, var(--checkbox-size));
			margin: 0;

			color: var(--color-on-primary, var(--color-on-accent));
			background-color: var(--radio-bg, var(--bg-main));

			border: var(--radio-border, var(--border-md));
			border-radius: var(--radio-radius, var(--radius));
			box-shadow: var(--shadow-control);

			cursor: pointer;
			transition:
				transform var(--duration-press) ease,
				box-shadow var(--duration-press) ease,
				background-color var(--duration-state) ease;
		}

		.mark::after {
			content: '';
			position: absolute;
			inset: 0;
			background-color: var(--radio-dot-color, currentColor);
			clip-path: var(--radio-dot, polygon(30% 30%, 70% 30%, 70% 70%, 30% 70%));
			opacity: 0;
			transform: scale(0.3);
			transition:
				opacity var(--duration-state) ease,
				transform var(--duration-state) var(--ease-pop);
		}

		.mark[aria-checked='true'] {
			background-color: var(--radio-checked-bg, var(--bg-primary));
		}

		.mark[aria-checked='true']::after {
			opacity: 1;
			transform: none;
		}

		.mark:hover:not(:disabled) {
			transform: translate(var(--offset-hover), var(--offset-hover));
			box-shadow: var(--shadow-hover);
		}

		.mark:focus-visible:not(:disabled, [aria-invalid='true']) {
			border-color: var(--color-border-focus, var(--color-line));
		}
		.mark:focus-visible:not(:disabled) {
			outline: var(--outline-hidden);
			transform: translate(var(--offset-hover), var(--offset-hover));
			box-shadow: var(--shadow-focus);
		}

		.mark:active:not(:disabled) {
			transform: translate(var(--offset-press-sm), var(--offset-press-sm));
			box-shadow: var(--shadow-pressed);
		}

		.mark[aria-invalid='true'],
		:global(fieldset[aria-invalid='true']) .mark {
			border-color: var(--color-border-invalid);
		}

		.mark[aria-invalid='true']:focus-visible:not(:disabled),
		:global(fieldset[aria-invalid='true']) .mark:focus-visible:not(:disabled) {
			box-shadow: var(--shadow-focus-destructive);
		}

		.mark:disabled {
			opacity: var(--disabled-opacity, 1);
			background-color: var(--radio-disabled-bg, var(--bg-disabled));
			color: var(--radio-disabled-fg, var(--color-disabled));
			border-color: var(--radio-disabled-border-color, var(--color-border-disabled));
			box-shadow: var(--shadow-none);
			cursor: not-allowed;
		}
	}
</style>
