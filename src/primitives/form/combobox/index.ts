import ComboboxRoot from './ComboboxRoot.svelte';
import ComboboxInput from './ComboboxInput.svelte';
import ComboboxContent from './ComboboxContent.svelte';
import ComboboxGroup from './ComboboxGroup.svelte';
import ComboboxItem from './ComboboxItem.svelte';

/**
 * Parts of a combobox: `Combobox.Root`, `Combobox.Input`, `Combobox.Content`, `Combobox.Group` and
 * `Combobox.Item`.
 * The user types to filter the items, then chooses one.
 */
export const Combobox = {
	Root: ComboboxRoot,
	Input: ComboboxInput,
	Content: ComboboxContent,
	Group: ComboboxGroup,
	Item: ComboboxItem
};

export type { ComboboxRootProps } from './ComboboxRoot.svelte';
export type { ComboboxInputProps } from './ComboboxInput.svelte';
export type { ComboboxContentProps } from './ComboboxContent.svelte';
export type { ComboboxGroupProps } from './ComboboxGroup.svelte';
export type { ComboboxItemProps, ComboboxItemState } from './ComboboxItem.svelte';
