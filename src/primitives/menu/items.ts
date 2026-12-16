/** Selector of the menu items a user can choose, in any of the three roles. */
export const ITEM_SELECTOR = '[role^="menuitem"]:not([aria-disabled="true"])';

/**
 * Lists the enabled items that belong to a menu panel itself, leaving out the ones of the
 * sub-menus nested in it.
 *
 * @param panel - The `role="menu"` element.
 */
export function ownItems(panel: HTMLElement): HTMLElement[] {
	const items = Array.from(panel.querySelectorAll<HTMLElement>(ITEM_SELECTOR));

	return items.filter((item) => item.closest('[role="menu"]') === panel);
}

/**
 * Text of an item without its shortcut hint, which typeahead matches against.
 *
 * @param item - A menu item element.
 */
export function itemText(item: HTMLElement): string {
	const text = item.querySelector('[data-menu-text]') ?? item;

	return text.textContent.trim();
}

/**
 * Text drawn for a shortcut: a shortcut written without `+` gets one between its characters
 * (`⌘E` becomes `⌘ + E`), and one that already has them is kept as written.
 *
 * @param shortcut - Shortcut as given to a menu item.
 */
export function shortcutText(shortcut: string): string {
	if (shortcut.includes('+')) return shortcut;

	return Array.from(shortcut).join(' + ');
}
