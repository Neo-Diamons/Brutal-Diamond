import { getContext } from 'svelte';

/** Context key under which the video menu shares its navigation with its parts. */
export const VIDEO_MENU = Symbol.for('bd-video-menu');

/** Context key under which a page of the video menu tells its rows whether it is shown. */
export const VIDEO_MENU_PAGE = Symbol.for('bd-video-menu-page');

/** Context key under which a `VideoMenu.Group` shares its choice with its options. */
export const VIDEO_MENU_GROUP = Symbol.for('bd-video-menu-group');

/** Identifier of the first page of the video menu. */
export const ROOT_PAGE = 'root';

/** Navigation state the video menu shares with its parts. */
export type VideoMenuContext = {
	/** Pages opened so far, from the first one to the one shown. */
	readonly path: string[];
	/** Identifier of the page shown. */
	readonly current: string;
	/** Opens a page. */
	push(id: string): void;
	/** Returns to the previous page. */
	back(): void;
	/** Closes the menu. */
	close(): void;
};

/** What a page of the video menu tells its rows. */
export type VideoMenuPageContext = {
	/** Identifier of the page. */
	readonly id: string;
	/** Whether the page is the one shown. */
	readonly active: boolean;
};

/** Choice a `VideoMenu.Group` shares with its options. */
export type VideoMenuGroupContext = {
	/** Value of the chosen option. */
	readonly value: string | undefined;
	/** Chooses an option. */
	choose(value: string): void;
};

/**
 * Reads the navigation of the video menu, and fails clearly when used outside it.
 *
 * @param part - Name of the part asking, for the error message.
 */
export function getVideoMenu(part: string): VideoMenuContext {
	const menu = getContext<VideoMenuContext | undefined>(VIDEO_MENU);
	if (!menu) throw new Error(`${part} must be used inside the settings menu of Video`);

	return menu;
}

/**
 * Reads the page a row belongs to.
 *
 * @param part - Name of the part asking, for the error message.
 */
export function getVideoMenuPage(part: string): VideoMenuPageContext {
	const page = getContext<VideoMenuPageContext | undefined>(VIDEO_MENU_PAGE);
	if (!page) throw new Error(`${part} must be used inside the settings menu of Video`);

	return page;
}
