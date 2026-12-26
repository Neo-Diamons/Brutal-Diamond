import { page } from 'vitest/browser';

/** The backdrop that closes the sheet. */
export const scrim = () => page.getByRole('button', { name: 'Close Filters' });

/** The button that opens the sheet. */
export const opener = () => page.getByRole('button', { name: 'Open filters' });

/** The harness output of the open state. */
export const state = () => page.getByTestId('open');

/** The dialog element of the sheet. */
export const panel = () => document.querySelector('[role="dialog"]') as HTMLElement;
