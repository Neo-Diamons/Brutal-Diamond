import DrawerRoot from './DrawerRoot.svelte';
import DrawerTrigger from './DrawerTrigger.svelte';
import DrawerContent from './DrawerContent.svelte';

/** Parts of a drawer: `Drawer.Root`, `Drawer.Trigger` and `Drawer.Content`. */
export const Drawer = {
	Root: DrawerRoot,
	Trigger: DrawerTrigger,
	Content: DrawerContent
};

export type { DrawerRootProps, DrawerOrientation } from './DrawerRoot.svelte';
export type { DrawerTriggerProps } from './DrawerTrigger.svelte';
export type { DrawerContentProps } from './DrawerContent.svelte';
