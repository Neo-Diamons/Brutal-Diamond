<script lang="ts" generics="Data extends SelectItemData">
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';
	import { floating } from '#lib/utils/overlay/floating.svelte';
	import { getSelect } from './context';
	import type { SelectItemData, SelectItemGroup } from './SelectContent.svelte';
	import SelectGroup from './SelectGroup.svelte';
	import SelectItem, { type SelectItemState } from './SelectItem.svelte';

	type Props = Omit<HTMLAttributes<HTMLUListElement>, 'children' | 'role' | 'id'> & {
		children?: Snippet;
		footer?: Snippet;
		items?: readonly (Data | SelectItemGroup<Data>)[];
		item?: Snippet<[Data, SelectItemState]>;
	};

	let { class: className, children, footer, items, item, ...rest }: Props = $props();

	const select = getSelect('Select.Content');

	let opened = $state(false);

	$effect.pre(() => {
		if (select.open) opened = true;
	});

	$effect(() => {
		if (items) return select.provide(items);
	});

	function keepTriggerFocus(event: MouseEvent): void {
		event.preventDefault();
	}
</script>

{#snippet choice(entry: Data)}
	<SelectItem value={entry.value} label={entry.label} disabled={entry.disabled}>
		{#snippet children(state)}
			{#if item}
				{@render item(entry, state)}
			{:else}
				{entry.label}
			{/if}
		{/snippet}
	</SelectItem>
{/snippet}

<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<div
	{@attach floating({
		open: () => select.open,
		anchor: () => document.getElementById(select.triggerId)
	})}
	data-part="listbox"
	class={['panel', className]}
	style:position-anchor={select.anchorName}
	popover="manual"
	tabindex="0"
	role="presentation"
	onmousedown={keepTriggerFocus}
>
	<ul
		{...rest}
		id={select.listboxId}
		role="listbox"
		class="list"
		aria-labelledby={select.labelId}
		aria-multiselectable={select.multiple || undefined}
	>
		{#if !items}
			{@render children?.()}
		{:else if opened}
			{#each items as entry ('items' in entry ? entry : entry.value)}
				{#if 'items' in entry}
					<SelectGroup label={entry.label}>
						{#each entry.items as grouped (grouped.value)}
							{@render choice(grouped)}
						{/each}
					</SelectGroup>
				{:else}
					{@render choice(entry)}
				{/if}
			{/each}
		{/if}
	</ul>
	{@render footer?.()}
</div>

<style>
	@layer bd.components {
		.panel {
			inset: auto;
			position-area: bottom;
			position-try-fallbacks: flip-block;
			width: anchor-size(width);
			margin: 0;
			margin-block: calc(var(--gap-xs) + var(--shadow-offset) * 2);
			max-height: var(--select-max-height);
			overflow-y: auto;
			padding: var(--menu-padding, 0);
			background-color: var(--select-panel-bg, var(--bg-main));
			color: inherit;
			border: var(--border-thin);
			border-radius: var(--menu-radius, var(--radius));
			box-shadow: var(--select-panel-shadow, var(--shadow-flat));
			transform-origin: top center;
			--bd-panel-scale-x: 1;
			--bd-panel-scale-y: 0.94;
		}

		.panel:popover-open {
			transition:
				opacity var(--duration-overlay) ease,
				transform var(--duration-overlay) var(--ease-pop);

			@starting-style {
				opacity: 0;
				transform: scale(var(--bd-panel-scale-x), var(--bd-panel-scale-y));
			}
		}

		.list {
			display: flex;
			flex-direction: column;
			margin: 0;
			padding: 0;
			list-style: none;
		}
	}
</style>
