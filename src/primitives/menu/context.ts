import { getContext } from 'svelte';

/** Context key under which `Menu.Root` shares its state with its parts. */
export const MENU = Symbol.for('bd-menu');

/** Side and alignment of a menu relative to its trigger. */
export type MenuPlacement =
	| 'bottom-start'
	| 'bottom-end'
	| 'top-start'
	| 'top-end'
	| 'right-start'
	| 'right-end'
	| 'left-start'
	| 'left-end';

/** Item the keyboard lands on when the menu opens. */
export type MenuEntry = 'pointer' | 'first' | 'last';

/** State `Menu.Root` shares with `Menu.Trigger`, `Menu.Content` and `Menu.Item`. */
export type MenuContext = {
	/** Whether the menu is shown. */
	open: boolean;
	/** Side and alignment of the menu relative to its trigger. */
	readonly placement: MenuPlacement;
	/** DOM id of the trigger. */
	readonly triggerId: string;
	/** DOM id of the menu. */
	readonly menuId: string;
	/** CSS anchor name that ties the menu to its trigger. */
	readonly anchorName: string;
	/** Remembers which item should take focus when the menu next opens. */
	expect: (entry: MenuEntry) => void;
	/** Shows the menu and remembers which item should take focus. */
	show: (entry: MenuEntry) => void;
	/** Hides the menu and puts focus back on the trigger. */
	hide: () => void;
	/** Returns the entry requested by the last `show` and resets it to `'pointer'`. */
	takeEntry: () => MenuEntry;
	/** The menu this one opens from, or `undefined` for the root menu. */
	readonly parent: MenuContext | undefined;
	/** Whether the text direction is right to left, which mirrors the side a sub-menu opens on. */
	rtl: boolean;
	/** Closes this menu and every menu it opens from, then puts focus back on the root trigger. */
	dismiss: () => void;
	/** Sets the area the pointer may cross toward an open sub-menu without leaving its trigger. */
	setGrace: (area: PointerArea | undefined) => void;
	/** Tells whether the pointer is on its way to an open sub-menu. */
	isGraced: (x: number, y: number) => boolean;
};

/** Tells whether a point, in viewport pixels, lies inside an area. */
export type PointerArea = (x: number, y: number) => boolean;

/**
 * Reads the state of the enclosing `Menu.Root`.
 *
 * @param part - Name of the calling component, used in the error message.
 * @throws When called outside that root.
 */
export function getMenu(part: string): MenuContext {
	const menu = getContext<MenuContext | undefined>(MENU);
	if (!menu) throw new Error(`${part} must be used inside Menu.Root`);
	return menu;
}

/** Context key under which `Menu.RadioGroup` shares its choice with its radio items. */
export const MENU_RADIO = Symbol.for('bd-menu-radio');

/** State `Menu.RadioGroup` shares with its `Menu.RadioItem`s. */
export type MenuRadioContext = {
	/** Value of the chosen radio item. */
	readonly value: string | undefined;
	/** Chooses the radio item with this value. */
	choose: (value: string) => void;
};
