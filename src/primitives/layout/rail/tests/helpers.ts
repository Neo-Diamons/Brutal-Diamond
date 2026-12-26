import { page } from 'vitest/browser';

/** The button that toggles the navigation. */
export const toggle = () => page.getByRole('button', { name: 'Toggle navigation' });

/** The harness output with this test id. */
export const field = (name: string) => page.getByTestId(name);
