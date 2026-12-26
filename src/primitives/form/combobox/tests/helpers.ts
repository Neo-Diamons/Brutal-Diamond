import { page } from 'vitest/browser';

/** The text field of the "Produce" combobox. */
export const input = () => page.getByRole('combobox', { name: 'Produce' });
