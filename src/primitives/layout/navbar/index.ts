import NavbarRoot from './NavbarRoot.svelte';
import NavbarItem from './NavbarItem.svelte';

/** Parts of a navbar: `Navbar.Root` and `Navbar.Item`. */
export const Navbar = {
	Root: NavbarRoot,
	Item: NavbarItem
};

export type { NavbarRootProps } from './NavbarRoot.svelte';
export type { NavbarItemProps } from './NavbarItem.svelte';
