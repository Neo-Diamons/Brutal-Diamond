<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	import type { SelectItemState } from './SelectItem.svelte';

	/** One choice given to `Select.Content` as data. Add the fields your `item` snippet draws. */
	export type SelectItemData = {
		/** Value the select takes when this item is chosen. Unique within the list. */
		value: string;
		/** Text of the item, shown in the trigger once chosen and used by search and type-to-find. */
		label: string;
		/** Prevents choosing this item. */
		disabled?: boolean;
	};

	/** Choices shown under a title, given to `Select.Content` among its `items`. */
	export type SelectItemGroup<Data extends SelectItemData = SelectItemData> = {
		/** Title shown above the choices. */
		label: string;
		/** The choices of the group. */
		items: readonly Data[];
	};

	/**
	 * Props of `Select.Content`, the framed panel that holds the list of items. `class` goes on the
	 * panel; any other `<ul>` attribute goes on the list.
	 *
	 * @example
	 * ```svelte
	 * <script lang="ts">
	 * 	import { Select } from 'brutal-diamond';
	 * <\/script>
	 *
	 * <Select.Root label="Status">
	 * 	<Select.Trigger placeholder="Pick one" />
	 * 	<Select.Content>
	 * 		<Select.Item value="all">All</Select.Item>
	 * 		<Select.Item value="done">Done</Select.Item>
	 * 	</Select.Content>
	 * </Select.Root>
	 * ```
	 *
	 * For a long list, give `items` instead of `Select.Item`s. The items are then only created when the
	 * list first opens, which keeps a page with a closed list fast. An entry with its own `items` is a
	 * group, titled by its `label`.
	 *
	 * ```svelte
	 * <script lang="ts">
	 * 	import { Select } from 'brutal-diamond';
	 *
	 * 	let { countries }: { countries: { value: string; label: string }[] } = $props();
	 * <\/script>
	 *
	 * <Select.Root label="Country">
	 * 	<Select.Trigger placeholder="Pick one" />
	 * 	<Select.Content items={countries}>
	 * 		{#snippet item(country)}{country.label}{/snippet}
	 * 	</Select.Content>
	 * </Select.Root>
	 * ```
	 */
	export type SelectContentProps<Data extends SelectItemData = SelectItemData> = Omit<
		HTMLAttributes<HTMLUListElement>,
		'children' | 'role' | 'id'
	> & {
		/** The `Select.Item`s to offer. Ignored with `items`. */
		children?: Snippet;
		/** The choices as data, created when the list first opens. */
		items?: readonly (Data | SelectItemGroup<Data>)[];
		/** Draws the content of one of the `items`. Defaults to its label. */
		item?: Snippet<[Data, SelectItemState]>;
	};
</script>

<script lang="ts" generics="Data extends SelectItemData">
	import { isDev } from '#lib/utils/dev';
	import SelectPanel from './SelectPanel.svelte';

	let { children, ...rest }: SelectContentProps<Data> = $props();

	$effect(() => {
		if (isDev() && children && rest.items) {
			console.warn(
				'Select.Content: give `items` or `Select.Item`s, not both; the children are ignored.'
			);
		}
	});
</script>

<SelectPanel {...rest}>
	{@render children?.()}
</SelectPanel>
