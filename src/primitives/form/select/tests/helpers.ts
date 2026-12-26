import { page } from 'vitest/browser';
import { expect } from 'vitest';

/** The trigger of the "Fruit" select. */
export const trigger = () => page.getByRole('combobox', { name: 'Fruit' });

/** Clicks the trigger and waits for the list to open. */
export async function openWithClick() {
	await trigger().click();
	await expect.element(trigger()).toHaveAttribute('aria-expanded', 'true');
}
