<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { HTMLLiAttributes } from 'svelte/elements';

	/** What `Select.Item` hands to its `children` snippet. */
	export type SelectItemState = {
		/** Whether this item is chosen. */
		selected: boolean;
		/** Whether the keyboard or pointer is on this item. */
		active: boolean;
	};

	/**
	 * Props of `Select.Item`, one choice with free content. Also accepts any `<li>` attribute.
	 *
	 * @example
	 * ```svelte
	 * <script lang="ts">
	 * 	import { Badge, Select } from 'brutal-diamond';
	 * <\/script>
	 *
	 * <Select.Root label="Status">
	 * 	<Select.Trigger placeholder="Pick one" />
	 * 	<Select.Content>
	 * 		<Select.Item value="reading" label="Reading">
	 * 			{#snippet children({ selected })}
	 * 				<Badge variant={selected ? 'primary' : 'secondary'}>175</Badge> Reading
	 * 			{/snippet}
	 * 		</Select.Item>
	 * 	</Select.Content>
	 * </Select.Root>
	 * ```
	 */
	export type SelectItemProps = Omit<
		HTMLLiAttributes,
		'children' | 'role' | 'id' | 'value' | 'aria-selected' | 'aria-disabled'
	> & {
		/** Value the select takes when this item is chosen. Unique within the list. */
		value: string;
		/** Plain text shown in the trigger once chosen. Defaults to the text of the item. */
		label?: string;
		/** Prevents choosing this item. */
		disabled?: boolean;
		/** Content of the item. Defaults to its label. */
		children?: Snippet<[SelectItemState]>;
	};
</script>

<script lang="ts">
	import { getContext } from 'svelte';
	import { getSelect, SELECT_GROUP, type SelectGroupContext } from './context';
	import { matchesQuery } from './search';

	let {
		value,
		label,
		disabled = false,
		class: className,
		children,
		onclick,
		onmousemove,
		...rest
	}: SelectItemProps = $props();

	const select = getSelect('Select.Item');
	const selected = $derived(select.isSelected(value));
	const active = $derived(select.activeValue === value);
	let element: HTMLLIElement | undefined = $state();
	const text = $derived(label ?? element?.textContent?.trim() ?? value);
	const matches = $derived(matchesQuery(text, select.query));
	const group = getContext<SelectGroupContext | undefined>(SELECT_GROUP);

	$effect(() => group?.setVisible(value, matches));

	$effect(() => select.register(value, label ?? (element as HTMLLIElement).textContent.trim()));

	function handleClick(event: MouseEvent & { currentTarget: HTMLLIElement }): void {
		if (disabled) return;

		onclick?.(event);
		if (event.defaultPrevented) return;

		select.select(value);
	}

	function handleMousemove(event: MouseEvent & { currentTarget: HTMLLIElement }): void {
		if (disabled) return;

		onmousemove?.(event);

		select.setActive(value);
	}
</script>

<li
	{...rest}
	bind:this={element}
	id={select.optionId(value)}
	role="option"
	data-part="option"
	class={['item', className]}
	data-value={value}
	hidden={!matches}
	data-active={active || undefined}
	aria-selected={selected}
	aria-disabled={disabled || undefined}
	onmousemove={handleMousemove}
	onclick={handleClick}
>
	<span class="content">
		{#if children}
			{@render children({ selected, active })}
		{:else}
			{label ?? value}
		{/if}
	</span>
</li>

<style>
	@layer bd.components {
		.item {
			display: flex;
			align-items: center;
			gap: var(--gap-xs);
			padding: var(--menu-item-padding, var(--padding-control));
			padding-block: var(--space-2);
			font: var(--font-field);
			flex-shrink: 0;
			min-block-size: var(
				--menu-item-height,
				calc(1lh + 2 * var(--padding-action-block) + var(--border-width-thin))
			);
			overflow: hidden;
			color: var(--color-ink);
			background-color: var(--menu-item-bg, var(--bg-main));
			border-radius: var(--menu-item-radius, 0);
			border-block-end: var(--border-width-thin) solid transparent;
			outline: var(--outline-hidden);
			outline-offset: var(--outline-inset-offset);
			cursor: pointer;
			transition:
				background-color var(--duration-press) ease,
				color var(--duration-press) ease,
				box-shadow var(--duration-press) ease;
		}

		.content {
			display: flex;
			flex: 1;
			align-items: center;
			gap: var(--gap-xs);
			min-width: 0;
		}

		.item::after {
			content: var(--select-item-check, none);
			flex-shrink: 0;
			width: 1em;
			height: 1em;
			background-color: currentcolor;
			mask: var(--select-item-check-mask, none);
		}

		.item:not([aria-selected='true'])::after {
			visibility: hidden;
		}

		.item[hidden] {
			display: none;
		}

		.item:not(:last-child) {
			border-block-end-color: var(--menu-item-divider-color, var(--color-line));
		}

		.item[data-active] {
			background-color: var(--select-item-active-bg);
			color: var(--select-item-active-fg);
			box-shadow: var(--select-item-active-shadow);
			outline-color: var(--select-item-active-outline-color);
		}

		.item[data-active]:dir(rtl) {
			box-shadow: var(--select-item-active-shadow-rtl);
		}

		.item[aria-selected='true'] {
			background-color: var(--select-item-selected-bg, var(--bg-primary));
			color: var(--select-item-selected-fg, var(--color-on-primary, var(--color-on-accent)));
		}

		.item[aria-selected='true'][data-active] {
			background-color: var(
				--select-item-selected-active-bg,
				var(--select-item-selected-bg, var(--bg-primary))
			);
		}

		.item:active:not([aria-disabled='true']) {
			box-shadow: var(--select-item-pressed-shadow);
		}

		.item:active:not([aria-disabled='true']):dir(rtl) {
			box-shadow: var(--select-item-pressed-shadow-rtl);
		}

		.item[aria-disabled='true'] {
			opacity: var(--disabled-opacity, 1);
			background-color: var(--menu-item-disabled-bg, var(--bg-disabled));
			color: var(--menu-item-disabled-fg, var(--color-disabled));
			cursor: not-allowed;
		}
	}
</style>
