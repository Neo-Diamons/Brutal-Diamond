import NavListRoot from './NavListRoot.svelte';
import NavListGroup from './NavListGroup.svelte';
import NavListItem from './NavListItem.svelte';

/** Parts of a navigation list: `NavList.Root`, `NavList.Group` and `NavList.Item`. */
export const NavList = {
	Root: NavListRoot,
	Group: NavListGroup,
	Item: NavListItem
};

export type { NavListRootProps } from './NavListRoot.svelte';
export type { NavListGroupProps } from './NavListGroup.svelte';
export type { NavListItemProps } from './NavListItem.svelte';
