import { getContext, setContext } from 'svelte';

/** Context key under which `Drawer.Root` shares its state with its trigger and content. */
export const DRAWER = Symbol.for('bd-drawer');

/** Shared state of a `Drawer`, read by its trigger and content. */
export type DrawerContext = {
	/** Id prefix of the trigger and the content. */
	id: string;
	/** Whether the drawer is expanded. */
	open: boolean;
	/** Whether the open or close transition has finished. */
	settled: boolean;
	/** Whether the trigger is blocked. */
	disabled: boolean;
	/** Opens the drawer when closed and closes it when open, unless disabled. */
	toggle: () => void;
};

export const setDrawerContext = (context: DrawerContext) => setContext(DRAWER, context);

export function getDrawerContext(): DrawerContext {
	const context = getContext<DrawerContext | undefined>(DRAWER);
	if (!context)
		throw new Error('Drawer.Trigger and Drawer.Content must be used inside Drawer.Root.');
	return context;
}
