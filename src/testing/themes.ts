/// <reference types="vite/client" />
import { it, expect, afterEach } from 'vitest';

import '#lib/styles/theming/modes/dark.css';
import { themes, type ThemeDefinition } from '#lib/styles/theming/registry';
import { THEMES, setTheme, type Theme } from '#lib/styles/theming/theme';

import.meta.glob('/src/styles/theming/themes/*/index.css', { eager: true });

/** Whether a theme is registered with `faintLines`, so its contrast floors are lower. */
export function hasFaintLines(theme: Theme): boolean {
	const definition: ThemeDefinition = themes[theme];
	return !!definition.faintLines;
}

/** Computed value of a token on the root element, empty when the theme leaves it unset. */
export const readToken = (name: string): string =>
	getComputedStyle(document.documentElement).getPropertyValue(name).trim();

/** Distance in pixels of the hard shadow, `0` for a theme without one. */
export const shadowOffset = (): number => parseFloat(readToken('--shadow-offset')) || 0;

/**
 * Declares tests that only apply to themes with a trait. They run in every theme that has it and
 * are skipped in the others; a guard fails when no theme has it, so detection cannot rot unseen.
 *
 * @param has - Reads the loaded theme and returns whether it has the trait.
 */
export function traitTests(has: () => boolean) {
	afterEach(() => {
		delete document.documentElement.dataset.theme;
	});

	it('is a trait of at least one theme', async () => {
		const found: Theme[] = [];
		for (const theme of THEMES) {
			await setTheme(theme);
			if (has()) found.push(theme);
		}
		expect(found).not.toEqual([]);
	});

	return (name: string, run: () => Promise<void>) =>
		it.for([...THEMES])(`${name} in the %s theme`, async (theme, { skip }) => {
			await setTheme(theme);
			skip(!has());
			await run();
		});
}
