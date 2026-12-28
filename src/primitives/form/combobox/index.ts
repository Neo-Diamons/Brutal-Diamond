/**
 * Parts of a combobox: `Combobox.Root`, `Combobox.Input`, `Combobox.Content`, `Combobox.Group` and
 * `Combobox.Item`.
 * The user types to filter the items, then chooses one.
 */
export * as Combobox from './parts';

export type { ComboboxRootProps } from './ComboboxRoot.svelte';
export type { ComboboxInputProps } from './ComboboxInput.svelte';
export type { ComboboxContentProps } from './ComboboxContent.svelte';
export type {
	SelectItemData as ComboboxItemData,
	SelectItemGroup as ComboboxItemGroup
} from '#lib/primitives/form/select/SelectContent.svelte';
export type { ComboboxGroupProps } from './ComboboxGroup.svelte';
export type { ComboboxItemProps, ComboboxItemState } from './ComboboxItem.svelte';
