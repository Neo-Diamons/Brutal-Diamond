import ListRoot from './ListRoot.svelte';
import ListItem from './ListItem.svelte';

/** Parts of a list: `List.Root` and `List.Item`. */
export const List = {
	Root: ListRoot,
	Item: ListItem
};

export type { ListRootProps, ListVariant } from './ListRoot.svelte';
export type { ListItemProps } from './ListItem.svelte';
