import { page } from 'vitest/browser';
import { expect } from 'vitest';

/** The "Quick links" navbar. */
export const navbar = () => page.getByRole('navigation', { name: 'Quick links' });

/** The navigation sidebar. */
export const sidebar = () => page.getByRole('navigation', { name: 'Navigation', exact: true });

/** The harness output with this test id. */
export const field = (name: string) => page.getByTestId(name);

/** The element of `Layout.Root`. */
export const root = () => page.getByTestId('root').element() as HTMLElement;

/** The element around the root, whose width decides whether the shell is narrow. */
export const frame = () => root().parentElement as HTMLElement;

/** Waits for the shell to finish reacting to a change. */
export const settle = () => new Promise((resolve) => setTimeout(resolve, 400));

/** Whether the main region is inert. */
export const inertMain = () => page.getByRole('main').element().hasAttribute('inert');

/** Sets the width of the frame. */
export const resize = (width: string) => {
	frame().style.width = width;
};

/** The "Sections" rail. */
export const rail = () => page.getByRole('navigation', { name: 'Sections' });

/** The sidebar shown as a sheet. */
export const dialog = () => page.getByRole('dialog', { name: 'Navigation' });

/** The button that toggles the navigation. */
export const toggle = () => page.getByRole('button', { name: 'Toggle navigation' });

/** The navbar link with this name. */
export const link = (name: string) => navbar().getByRole('link', { name });

/** How many dialogs are in the document. */
export const dialogs = () => document.querySelectorAll('[role="dialog"]').length;

/** Opens the sheet from the "Inbox" link and waits for it to settle. */
export const openSheet = async () => {
	await link('Inbox').click();
	await expect.element(field('open')).toHaveTextContent('true');
	await expect.element(sidebar()).toBeVisible();
	await settle();
};
