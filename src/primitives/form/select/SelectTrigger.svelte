<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { HTMLButtonAttributes } from 'svelte/elements';

	/** What `Select.Trigger` hands to its `children` snippet. */
	export type SelectTriggerState = {
		/** Value of the chosen item. */
		value: string | undefined;
		/** Label of the chosen item. */
		label: string | undefined;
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
		/** Content of the trigger. Defaults to the label of the chosen item. */
		children?: Snippet<[SelectTriggerState]>;
	};
</script>

<script lang="ts">
	import { isCharacterKey } from '../../utils/keys';
	import { getSelect } from './context';
	import { navigate } from './navigate';

	const TRIGGER_KEYS = ['ArrowDown', 'ArrowUp', 'Home', 'End', 'Escape', 'Tab', 'Enter', ' '];

	let {
		placeholder,
		class: className,
		disabled,
		children,
		onclick,
		onkeydown,
		...rest
	}: SelectTriggerProps = $props();

	const select = getSelect('Select.Trigger');
	const isDisabled = $derived(disabled || select.disabled);
	const label = $derived(select.selectedLabel ?? select.value);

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
	class={['trigger', className]}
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
		{@render children({ value: select.value, label, open: select.open })}
	{:else}
		<span class="text">{label ?? placeholder ?? ''}</span>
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
			background-color: var(--bg-main);

			border: var(--border-thin);
			border-radius: var(--radius-sharp);
			box-shadow: var(--shadow-flat);

			outline: var(--border-width-sm) solid transparent;
			cursor: pointer;
			transition:
				transform var(--duration-press) ease,
				box-shadow var(--duration-press) ease;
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
			border-inline: var(--space-3) solid transparent;
			border-top: var(--space-3) solid var(--color-ink);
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

		.trigger:focus-visible:not(:disabled) {
			transform: translate(var(--offset-hover), var(--offset-hover));
			box-shadow: var(--shadow-focus);
		}

		.trigger:active:not(:disabled) {
			transform: translate(var(--offset-press-sm), var(--offset-press-sm));
			box-shadow: var(--shadow-pressed);
		}

		.trigger[aria-invalid='true'] {
			border-color: var(--border-color-invalid);
		}

		.trigger[aria-invalid='true']:focus-visible:not(:disabled) {
			box-shadow: var(--shadow-focus-destructive);
		}

		.trigger:disabled {
			background-color: var(--bg-disabled);
			color: var(--color-disabled);
			border-color: var(--border-color-disabled);
			box-shadow: var(--shadow-none);
			cursor: not-allowed;
		}

		.trigger:disabled::after {
			border-top-color: var(--color-disabled);
		}
	}
</style>
