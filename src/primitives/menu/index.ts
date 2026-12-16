import MenuRoot from './MenuRoot.svelte';
import MenuTrigger from './MenuTrigger.svelte';
import MenuContent from './MenuContent.svelte';
import MenuGroup from './MenuGroup.svelte';
import MenuItem from './MenuItem.svelte';
import MenuCheckboxItem from './MenuCheckboxItem.svelte';
import MenuRadioGroup from './MenuRadioGroup.svelte';
import MenuRadioItem from './MenuRadioItem.svelte';
import MenuLabel from './MenuLabel.svelte';
import MenuSub from './MenuSub.svelte';
import MenuSubTrigger from './MenuSubTrigger.svelte';
import MenuSubContent from './MenuSubContent.svelte';

/** Parts of a menu: `Menu.Root`, `Menu.Trigger`, `Menu.Content`, `Menu.Group`, `Menu.Label`, `Menu.Item`, `Menu.CheckboxItem`, `Menu.RadioGroup`, `Menu.RadioItem`, `Menu.Sub`, `Menu.SubTrigger` and `Menu.SubContent`. */
export const Menu = {
	Root: MenuRoot,
	Trigger: MenuTrigger,
	Content: MenuContent,
	Group: MenuGroup,
	Label: MenuLabel,
	Item: MenuItem,
	CheckboxItem: MenuCheckboxItem,
	RadioGroup: MenuRadioGroup,
	RadioItem: MenuRadioItem,
	Sub: MenuSub,
	SubTrigger: MenuSubTrigger,
	SubContent: MenuSubContent
};

export type { MenuPlacement } from './context';
export type { MenuRootProps } from './MenuRoot.svelte';
export type { MenuTriggerProps, MenuTriggerAttributes } from './MenuTrigger.svelte';
export type { MenuContentProps } from './MenuContent.svelte';
export type { MenuGroupProps } from './MenuGroup.svelte';
export type { MenuItemProps, MenuItemVariant } from './MenuItem.svelte';
export type { MenuLabelProps } from './MenuLabel.svelte';
export type { MenuCheckboxItemProps } from './MenuCheckboxItem.svelte';
export type { MenuRadioGroupProps } from './MenuRadioGroup.svelte';
export type { MenuRadioItemProps } from './MenuRadioItem.svelte';
export type { MenuSubProps } from './MenuSub.svelte';
export type { MenuSubTriggerProps } from './MenuSubTrigger.svelte';
export type { MenuSubContentProps } from './MenuSubContent.svelte';
