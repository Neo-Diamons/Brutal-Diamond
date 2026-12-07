import ComboboxRoot from './ComboboxRoot.svelte';
import ComboboxInput from './ComboboxInput.svelte';
import ComboboxContent from './ComboboxContent.svelte';
import SelectGroup from '../select/SelectGroup.svelte';
import SelectItem from '../select/SelectItem.svelte';

/**
 * Parts of a combobox: `Combobox.Root`, `Combobox.Input`, `Combobox.Content`, `Combobox.Group` and
 * `Combobox.Item`.
 * The user types to filter the items, then chooses one.
 */
export const Combobox = {
	Root: ComboboxRoot,
	Input: ComboboxInput,
	Content: ComboboxContent,
	Group: SelectGroup,
	Item: SelectItem
};

export type { ComboboxRootProps } from './ComboboxRoot.svelte';
export type { ComboboxInputProps } from './ComboboxInput.svelte';
export type { ComboboxContentProps } from './ComboboxContent.svelte';
export type { SelectGroupProps as ComboboxGroupProps } from '../select/SelectGroup.svelte';
export type {
	SelectItemProps as ComboboxItemProps,
	SelectItemState as ComboboxItemState
} from '../select/SelectItem.svelte';
