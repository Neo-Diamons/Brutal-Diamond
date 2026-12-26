import { page } from 'vitest/browser';

/** The navigation sidebar. */
export const sidebar = () => page.getByRole('navigation', { name: 'Navigation', exact: true });

/** The button that toggles the navigation. */
export const toggle = () => page.getByRole('button', { name: 'Toggle navigation' });

/** The sidebar found by test id, which works while it is collapsed. */
export const collapsedSidebar = () => page.getByTestId('sidebar');

/** The harness output with this test id. */
export const field = (name: string) => page.getByTestId(name);
