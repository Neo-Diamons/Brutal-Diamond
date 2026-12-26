import { page, userEvent } from 'vitest/browser';

/** The "Actions" menu button. */
export const trigger = () => page.getByRole('button', { name: 'Actions' });

/** The menu item with this name. */
export const item = (name: string) => page.getByRole('menuitem', { name });

/** Opens the menu from the keyboard. */
export async function openMenu(): Promise<void> {
	(trigger().element() as HTMLElement).focus();
	await userEvent.keyboard('{ArrowDown}');
}
