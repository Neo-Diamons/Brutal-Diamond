import { page } from 'vitest/browser';

/** The link with this name. */
export const link = (name: string) => page.getByRole('link', { name });
