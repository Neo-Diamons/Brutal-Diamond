import SelectRoot from './SelectRoot.svelte';
import SelectTrigger from './SelectTrigger.svelte';
import SelectContent from './SelectContent.svelte';
import SelectItem from './SelectItem.svelte';
import SelectGroup from './SelectGroup.svelte';

/**
 * Parts of a select: `Select.Root`, `Select.Trigger`, `Select.Content`, `Select.Group` and
 * `Select.Item`.
 * `Select.Root` alone renders a native `<select>` when given `options`.
 */
export const Select = {
	Root: SelectRoot,
	Trigger: SelectTrigger,
	Content: SelectContent,
	Group: SelectGroup,
	Item: SelectItem
};

export type { SelectOption, SelectOptionGroup } from './SelectNative.svelte';
export type {
	SelectRootProps,
	SelectRootNativeProps,
	SelectRootCustomProps
} from './SelectRoot.svelte';
export type { SelectTriggerProps, SelectTriggerState } from './SelectTrigger.svelte';
export type { SelectContentProps } from './SelectContent.svelte';
export type { SelectItemProps, SelectItemState } from './SelectItem.svelte';
export type { SelectGroupProps } from './SelectGroup.svelte';
