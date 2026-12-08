import MenuRoot from './MenuRoot.svelte';
import MenuTrigger from './MenuTrigger.svelte';
import MenuContent from './MenuContent.svelte';
import MenuGroup from './MenuGroup.svelte';
import MenuItem from './MenuItem.svelte';

/** Parts of a menu: `Menu.Root`, `Menu.Trigger`, `Menu.Content`, `Menu.Group` and `Menu.Item`. */
export const Menu = {
	Root: MenuRoot,
	Trigger: MenuTrigger,
	Content: MenuContent,
	Group: MenuGroup,
	Item: MenuItem
};

export type { MenuPlacement } from './context';
export type { MenuRootProps } from './MenuRoot.svelte';
export type { MenuTriggerProps, MenuTriggerAttributes } from './MenuTrigger.svelte';
export type { MenuContentProps } from './MenuContent.svelte';
export type { MenuGroupProps } from './MenuGroup.svelte';
export type { MenuItemProps, MenuItemVariant } from './MenuItem.svelte';
