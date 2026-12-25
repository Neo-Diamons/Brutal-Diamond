import { getContext } from 'svelte';

/** Context key under which `Shell.Root` shares its state with the other layout parts. */
export const LAYOUT = Symbol.for('bd-layout');

/** Context key set while rendering inside a `Sidebar.Root`, which a `Shell.Root` resets. */
export const IN_SIDEBAR = Symbol.for('bd-layout-in-sidebar');

/** Name of a layout part that a toggle can reveal. */
export type LayoutRegion = 'rail' | 'sidebar' | 'navbar';

/** State `Shell.Root` shares with its parts. */
export type LayoutContext = {
	/** Value of the active rail item, which is the sidebar section on display. */
	section: string | undefined;
	/** Whether the sidebar is expanded, or on a sheet shell whether its sheet is open. */
	navOpen: boolean;
	/** Whether a `Rail.Root` is mounted. */
	readonly hasRail: boolean;
	/** Whether the shell is narrower than `--layout-breakpoint`. */
	readonly narrow: boolean;
	/** Whether the sidebar shows in a sheet: the shell is narrow and has a navbar. */
	readonly sheet: boolean;
	/** Whether the sidebar is open and floats over the main content of a narrow shell. */
	readonly floating: boolean;
	/** Id of the sidebar, when one is mounted. */
	readonly sidebarId: string | undefined;
	/** Id of the element a toggle controls: the sidebar, or else the rail. */
	readonly controlsId: string | undefined;
	/** Registers a mounted region, with the id a toggle controls if it has one; returns the function that unregisters it. */
	register: (region: LayoutRegion, id?: () => string) => () => void;
};

/**
 * Reads the state of the enclosing `Shell.Root`.
 *
 * @param part - Name of the calling component, used in the error message.
 * @throws When called outside a `Shell.Root`.
 */
export function getLayout(part: string): LayoutContext {
	const layout = getContext<LayoutContext | undefined>(LAYOUT);
	if (!layout) throw new Error(`${part} must be used inside Shell.Root`);
	return layout;
}
