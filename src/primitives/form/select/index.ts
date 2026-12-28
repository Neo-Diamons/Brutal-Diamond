/**
 * Parts of a select: `Select.Root`, `Select.Trigger`, `Select.Content`, `Select.Group` and
 * `Select.Item`.
 * `Select.Root` alone renders a native `<select>` when given `options`.
 */
export * as Select from './parts';

export type { SelectOption, SelectOptionGroup } from './SelectNative.svelte';
export type {
	SelectRootProps,
	SelectRootNativeProps,
	SelectRootCustomProps
} from './SelectRoot.svelte';
export type { SelectTriggerProps, SelectTriggerState } from './SelectTrigger.svelte';
export type { SelectContentProps, SelectItemData, SelectItemGroup } from './SelectContent.svelte';
export type { SelectItemProps, SelectItemState } from './SelectItem.svelte';
export type { SelectGroupProps } from './SelectGroup.svelte';
