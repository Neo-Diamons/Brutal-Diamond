<script lang="ts" module>
	import type { HTMLInputAttributes } from 'svelte/elements';

	/**
	 * Props of `Combobox.Input`, the text field that filters and shows the chosen item. Also accepts
	 * any `<input>` attribute.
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
	>;
</script>

<script lang="ts">
	import { getSelect } from '#lib/primitives/form/select/context';
	import { navigate } from '#lib/primitives/form/select/navigate';

	const INPUT_KEYS = ['ArrowDown', 'ArrowUp', 'Escape', 'Tab'];

	let {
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
	const text = $derived(draft ?? select.selectedLabel ?? '');

	$effect(() => {
		if (!select.open) draft = undefined;
	});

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

	function handleKeydown(event: KeyboardEvent & { currentTarget: HTMLInputElement }): void {
		onkeydown?.(event);
		if (event.defaultPrevented) return;

		const isChoosing = event.key === 'Enter' && select.open;
		const keys = isChoosing ? [...INPUT_KEYS, 'Enter'] : INPUT_KEYS;
		navigate(select, event, keys);
	}
</script>

<div class="field" data-open={select.open || undefined}>
	<input
		{...rest}
		id={select.triggerId}
		type="text"
		role="combobox"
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

		.field::after {
			content: '';
			position: absolute;
			top: 50%;
			inset-inline-end: var(--space-5);
			translate: 0 -50%;
			border-inline: var(--space-3) solid transparent;
			border-top: var(--space-3) solid var(--color-ink);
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
			background-color: var(--bg-main);

			border: var(--border-thin);
			border-radius: var(--radius);
			box-shadow: var(--shadow-flat);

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
			background-color: var(--bg-disabled);
			color: var(--color-disabled);
			border-color: var(--color-border-disabled);
			box-shadow: var(--shadow-none);
			cursor: not-allowed;
		}
	}
</style>
