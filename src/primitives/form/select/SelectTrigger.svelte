<script lang="ts" module>
	import type { SelectMessages } from '#lib/utils/i18n/messages.svelte';
	import type { Snippet } from 'svelte';
	import type { HTMLButtonAttributes } from 'svelte/elements';

	/** What `Select.Trigger` hands to its `children` snippet. */
	export type SelectTriggerState = {
		/** Value of the chosen item. The first chosen one when several can be. */
		value: string | undefined;
		/** Values of every chosen item. */
		values: readonly string[];
		/** Label of the chosen item, or the labels of the chosen items joined by commas. */
		label: string | undefined;
		/** Labels of the chosen items, in the order they were chosen. */
		labels: readonly string[];
		/** Whether the list is shown. */
		open: boolean;
	};

	/**
	 * Props of `Select.Trigger`, the button that opens the list. Also accepts any `<button>`
	 * attribute.
	 *
	 * @example
	 * ```svelte
	 * <script lang="ts">
	 * 	import { Badge, Select } from 'brutal-diamond';
	 * <\/script>
	 *
	 * <Select.Root label="Status" value="all">
	 * 	<Select.Trigger placeholder="Pick one">
	 * 		{#snippet children({ label })}
	 * 			<Badge>221</Badge> {label}
	 * 		{/snippet}
	 * 	</Select.Trigger>
	 * 	<Select.Content>
	 * 		<Select.Item value="all" label="All" />
	 * 	</Select.Content>
	 * </Select.Root>
	 * ```
	 */
	export type SelectTriggerProps = Omit<
		HTMLButtonAttributes,
		'children' | 'type' | 'role' | 'id' | 'value'
	> & {
		/** Text shown while no item is chosen. */
		placeholder?: string;
		/**
		 * Keeps the chips on one row: the first one shows, and a `+N` badge counts the others. Only
		 * used when the root is `multiple`.
		 */
		compact?: boolean;
		/** Texts of the component, to translate or reword. */
		messages?: Partial<SelectMessages>;
		/** Content of the trigger. Defaults to the label of the chosen item. */
		children?: Snippet<[SelectTriggerState]>;
	};
</script>

<script lang="ts">
	import { isCharacterKey } from '#lib/utils/keyboard/keys';
	import { getSelect } from './context';
	import { navigate } from './navigate';
	import { joinLabels } from './selection';
	import SelectChips from './SelectChips.svelte';

	const TRIGGER_KEYS = ['ArrowDown', 'ArrowUp', 'Home', 'End', 'Escape', 'Tab', 'Enter', ' '];

	let {
		placeholder,
		compact = false,
		messages,
		class: className,
		disabled,
		children,
		onclick,
		onkeydown,
		...rest
	}: SelectTriggerProps = $props();

	const select = getSelect('Select.Trigger');
	const isDisabled = $derived(disabled || select.disabled);
	const labels = $derived(select.selectedLabels.map((entry) => entry.label));
	const label = $derived(labels.length > 0 ? joinLabels(labels) : select.value);

	function isTypeable(event: KeyboardEvent): boolean {
		const isSpaceToggle = event.key === ' ' && !select.isTyping;

		return isCharacterKey(event) && !isSpaceToggle;
	}

	function handleClick(event: MouseEvent & { currentTarget: HTMLButtonElement }): void {
		onclick?.(event);
		if (event.defaultPrevented) return;

		select.toggle();
	}

	function handleKeydown(event: KeyboardEvent & { currentTarget: HTMLButtonElement }): void {
		onkeydown?.(event);
		if (event.defaultPrevented) return;

		if (isTypeable(event)) {
			event.preventDefault();
			select.type(event.key);
			return;
		}

		navigate(select, event, TRIGGER_KEYS);
	}
</script>

<button
	{...rest}
	id={select.triggerId}
	type="button"
	role="combobox"
	data-part="field"
	class={['trigger', className]}
	data-multiple={(select.multiple && !children) || undefined}
	data-compact={compact || undefined}
	aria-haspopup="listbox"
	aria-expanded={select.open}
	aria-controls={select.listboxId}
	aria-required={select.required || undefined}
	aria-activedescendant={select.open && select.activeValue !== undefined
		? select.optionId(select.activeValue)
		: undefined}
	disabled={isDisabled}
	onclick={handleClick}
	onkeydown={handleKeydown}
>
	{#if children}
		{@render children({
			value: select.value,
			values: select.values,
			label,
			labels,
			open: select.open
		})}
	{:else if select.multiple && labels.length > 0}
		<SelectChips {compact} {messages} />
		{#if placeholder}
			<span class="text placeholder">{placeholder}</span>
		{/if}
	{:else}
		<span class="text">{(select.multiple ? undefined : label) ?? placeholder ?? ''}</span>
	{/if}
</button>

<style>
	@layer bd.components {
		.trigger {
			appearance: none;
			position: relative;
			display: flex;
			align-items: center;
			gap: var(--gap-xs);
			width: 100%;
			padding: var(--padding-control);
			padding-inline-end: calc(var(--space-5) + 3 * var(--space-3));
			block-size: calc(1lh + 2 * var(--padding-action-block) + 2 * var(--border-width-thin));
			overflow: hidden;
			text-align: start;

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

		.trigger[data-multiple] {
			flex-wrap: wrap;
			gap: var(--gap-xs) var(--gap-md);
			block-size: auto;
			min-block-size: calc(1lh + 2 * var(--padding-action-block) + 2 * var(--border-width-thin));
			overflow: visible;
		}

		.trigger[data-multiple][data-compact] {
			flex-wrap: nowrap;
			overflow: hidden;
		}

		.placeholder {
			color: var(--color-muted);
		}

		.text {
			min-width: 0;
			overflow: hidden;
			text-overflow: ellipsis;
			white-space: nowrap;
		}

		.trigger::after {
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
			transition: rotate var(--duration-state) var(--ease-pop);
		}

		.trigger[aria-expanded='true']::after {
			rotate: 180deg;
		}

		.trigger:hover:not(:disabled) {
			transform: translate(var(--offset-hover), var(--offset-hover));
			box-shadow: var(--shadow-hover);
		}

		.trigger:focus-visible:not(:disabled, [aria-invalid='true']) {
			border-color: var(--color-border-focus, var(--color-line));
		}
		.trigger:focus-visible:not(:disabled) {
			transform: translate(var(--offset-hover), var(--offset-hover));
			box-shadow: var(--shadow-focus);
		}

		.trigger:active:not(:disabled) {
			transform: translate(var(--offset-press-sm), var(--offset-press-sm));
			box-shadow: var(--shadow-pressed);
		}

		.trigger[aria-invalid='true'] {
			border-color: var(--color-border-invalid);
		}

		.trigger[aria-invalid='true']:focus-visible:not(:disabled) {
			box-shadow: var(--shadow-focus-destructive);
		}

		.trigger:disabled {
			opacity: var(--disabled-opacity, 1);
			background-color: var(--field-disabled-bg, var(--bg-disabled));
			color: var(--field-disabled-fg, var(--color-disabled));
			border-color: var(--field-disabled-border-color, var(--color-border-disabled));
			box-shadow: var(--shadow-none);
			cursor: not-allowed;
		}

		.trigger:disabled::after {
			border-top-color: var(--color-disabled);
		}
	}
</style>
