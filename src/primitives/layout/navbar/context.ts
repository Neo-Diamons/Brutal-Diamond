import { getContext } from 'svelte';

/** Context key under which `Navbar.Root` shares its state with its items. */
export const NAVBAR = Symbol.for('bd-navbar');

/** State `Navbar.Root` shares with its items. */
export type NavbarContext = {
	/** Value of the selected item. */
	value: string | undefined;
};

/**
 * Reads the state of the enclosing `Navbar.Root`.
 *
 * @param part - Name of the calling component, used in the error message.
 * @throws When called outside a `Navbar.Root`.
 */
export function getNavbar(part: string): NavbarContext {
	const navbar = getContext<NavbarContext | undefined>(NAVBAR);
	if (!navbar) throw new Error(`${part} must be used inside Navbar.Root`);
	return navbar;
}
