<script lang="ts" module>
	import type { HTMLInputAttributes } from 'svelte/elements';
	import type { SelectMessages } from '#lib/utils/i18n/messages.svelte';

	/**
	 * Props of `Combobox.Input`, the text field that filters and shows the chosen item, or the chosen
	 * items as chips when the root is `multiple`. Also accepts any `<input>` attribute.
	 *
	 * @example
	 * ```svelte
	 * <script lang="ts">
	 * 	import { Combobox } from 'brutal-diamond';
	 * <\/script>
	 *
	 * <Combobox.Root label="Country" value="fr">
	 * 	<Combobox.Input placeholder="Type a country" />
	 * 	<Combobox.Content>
	 * 		<Combobox.Item value="fr">France</Combobox.Item>
	 * 	</Combobox.Content>
	 * </Combobox.Root>
	 * ```
	 */
	export type ComboboxInputProps = Omit<
		HTMLInputAttributes,
		'children' | 'type' | 'role' | 'id' | 'value' | 'name' | 'required'
	> & {
		/**
		 * Keeps the chips on one row: the first one shows, and a `+N` badge counts the others. Only
		 * used when the root is `multiple`.
		 */
		compact?: boolean;
		/** Texts of the chips, to translate or reword. Only used when the root is `multiple`. */
		messages?: Partial<SelectMessages>;
	};
</script>

<script lang="ts">
	import { getSelect } from '#lib/primitives/form/select/context';
	import { navigate } from '#lib/primitives/form/select/navigate';
	import SelectChips from '#lib/primitives/form/select/SelectChips.svelte';

	const INPUT_KEYS = ['ArrowDown', 'ArrowUp', 'Escape', 'Tab'];

	let {
		compact = false,
		messages,
		class: className,
		disabled,
		oninput,
		onclick,
		onfocus,
		onkeydown,
		...rest
	}: ComboboxInputProps = $props();

	const select = getSelect('Combobox.Input', 'Combobox.Root');
	const isDisabled = $derived(disabled || select.disabled);
	let draft = $state<string>();
	let inputElement = $state<HTMLInputElement>();
	const text = $derived(draft ?? (select.multiple ? '' : select.selectedLabel) ?? '');

	$effect(() => {
		if (!select.open) draft = undefined;
	});

	$effect(() => {
		if (select.multiple && select.query === '') draft = undefined;
	});

	function removeLast(): void {
		const last = select.selectedLabels.at(-1);
		if (last) select.select(last.value);
	}

	function handleInput(event: Event & { currentTarget: HTMLInputElement }): void {
		oninput?.(event);

		draft = event.currentTarget.value;
		if (!select.open) select.show();
		select.setQuery(draft);
	}

	function handleClick(event: MouseEvent & { currentTarget: HTMLInputElement }): void {
		onclick?.(event);
		if (event.defaultPrevented || select.open) return;

		event.currentTarget.select();
		select.show();
	}

	function handleFocus(event: FocusEvent & { currentTarget: HTMLInputElement }): void {
		onfocus?.(event);

		event.currentTarget.select();
	}

	function handleFieldMousedown(event: MouseEvent): void {
		if (!select.multiple || event.target === inputElement) return;

		event.preventDefault();
	}

	function handleFieldClick(event: MouseEvent): void {
		if (!select.multiple || isDisabled) return;

		const target = event.target as HTMLElement;
		if (target === inputElement) return;

		inputElement?.focus();
		if (!select.open) select.show();
	}

	function handleKeydown(event: KeyboardEvent & { currentTarget: HTMLInputElement }): void {
		onkeydown?.(event);
		if (event.defaultPrevented) return;

		const isBackspaceOnEmpty =
			event.key === 'Backspace' && select.multiple && event.currentTarget.value === '';
		if (isBackspaceOnEmpty) {
			removeLast();
			return;
		}

		const isChoosing = event.key === 'Enter' && select.open;
		const keys = isChoosing ? [...INPUT_KEYS, 'Enter'] : INPUT_KEYS;
		navigate(select, event, keys);
	}
</script>

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
<div
	data-part="field-group"
	class="field"
	data-open={select.open || undefined}
	data-multiple={select.multiple || undefined}
	data-compact={compact || undefined}
	onmousedown={handleFieldMousedown}
	onclick={handleFieldClick}
>
	{#if select.multiple}
		<SelectChips {compact} {messages} />
	{/if}
	<input
		{...rest}
		bind:this={inputElement}
		id={select.triggerId}
		type="text"
		role="combobox"
		data-part="field"
		class={['input', className]}
		autocomplete="off"
		aria-autocomplete="list"
		aria-expanded={select.open}
		aria-controls={select.listboxId}
		aria-required={select.required || undefined}
		aria-activedescendant={select.open && select.activeValue !== undefined
			? select.optionId(select.activeValue)
			: undefined}
		disabled={isDisabled}
		value={text}
		oninput={handleInput}
		onclick={handleClick}
		onfocus={handleFocus}
		onkeydown={handleKeydown}
	/>
</div>

<style>
	@layer bd.components {
		.field {
			position: relative;
			display: flex;
			flex-direction: column;
		}

		.field[data-multiple] {
			flex-direction: row;
			flex-wrap: wrap;
			align-items: center;
			gap: var(--gap-xs) var(--gap-md);
			padding: var(--padding-control);
			padding-inline-end: calc(var(--space-5) + 3 * var(--space-3));
			min-block-size: calc(1lh + 2 * var(--padding-action-block) + 2 * var(--border-width-thin));
			background-color: var(--field-bg, var(--bg-main));
			border: var(--field-border, var(--border-thin));
			border-radius: var(--field-radius, var(--radius));
			box-shadow: var(--field-shadow, var(--shadow-flat));
			transition:
				transform var(--duration-press) ease,
				box-shadow var(--duration-press) ease;
		}

		.field[data-multiple]:hover:not(:has(.input:disabled)) {
			transform: translate(var(--offset-hover), var(--offset-hover));
			box-shadow: var(--shadow-hover);
		}

		.field[data-multiple]:focus-within:not(:has(.input:disabled)) {
			transform: translate(var(--offset-hover), var(--offset-hover));
			box-shadow: var(--shadow-focus);
		}

		.field[data-compact] {
			flex-wrap: nowrap;
			overflow: hidden;
		}

		.field[data-compact] .input {
			flex: 1 1 4ch;
		}

		.field[data-multiple] .input {
			flex: 1 1 8ch;
			min-inline-size: 0;
			width: auto;
			padding: 0;
			block-size: auto;
			background: none;
			border: none;
			box-shadow: none;
			transform: none;
		}

		.field[data-multiple] .input:is(:hover, :focus):not(:disabled) {
			transform: none;
			box-shadow: none;
		}

		.field[data-multiple]:has(.input:disabled) {
			background-color: var(--field-disabled-bg, var(--bg-disabled));
			border-color: var(--field-disabled-border-color, var(--color-border-disabled));
			box-shadow: var(--shadow-none);
		}

		.field::after {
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

		.field[data-open]::after {
			rotate: 180deg;
		}

		.input {
			appearance: none;
			width: 100%;
			padding: var(--padding-control);
			padding-inline-end: calc(var(--space-5) + 3 * var(--space-3));
			block-size: calc(1lh + 2 * var(--padding-action-block) + 2 * var(--border-width-thin));

			font: var(--font-field);

			color: var(--color-ink);
			background-color: var(--field-bg, var(--bg-main));

			border: var(--field-border, var(--border-thin));
			border-radius: var(--field-radius, var(--radius));
			box-shadow: var(--field-shadow, var(--shadow-flat));

			outline: var(--outline-hidden);
			transition:
				transform var(--duration-press) ease,
				box-shadow var(--duration-press) ease;
		}

		.input::placeholder {
			color: var(--color-muted);
			font-weight: var(--font-weight-regular);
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
	}
</style>
