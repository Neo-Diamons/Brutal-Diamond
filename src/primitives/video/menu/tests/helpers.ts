import { page } from 'vitest/browser';

/** The text of the harness state output. */
export const state = () => page.getByTestId('state').element().textContent;
