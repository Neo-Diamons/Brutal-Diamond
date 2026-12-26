import { page } from 'vitest/browser';
import { afterEach, describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';

import '#lib/styles/index.css';
import '#lib/styles/theming/themes/neo-brutalism/index.css';
import '#lib/styles/theming/themes/outline/index.css';
import '#lib/styles/theming/modes/dark.css';
import { MODES, THEMES, setMode, setTheme } from '#lib/styles/theming/theme';
import { contrast, token } from '#lib/testing/contrast';
import Separator from '#lib/primitives/separator/Separator.svelte';

const separator = () => page.getByRole('separator');

afterEach(() => {
	delete document.documentElement.dataset.theme;
	delete document.documentElement.dataset.mode;
});

describe.each(THEMES)('Separator in the %s theme', (theme) => {
	describe.each(MODES)('and the %s mode', (mode) => {
		it.each(['horizontal', 'vertical'] as const)(
			'is visible against a surface when %s',
			async (orientation) => {
				await setTheme(theme);
				await setMode(mode);
				render(Separator, { orientation });
				const style = getComputedStyle(separator().element());
				const side = orientation === 'horizontal' ? 'Top' : 'Left';
				const width = parseFloat(style[`border${side}Width`]);
				const color = style[`border${side}Color`];
				const surface = token('--bg-main');

				expect(width).toBeGreaterThan(0);
				expect(style[`border${side}Style`]).not.toBe('none');
				expect(contrast(color, surface)).toBeGreaterThanOrEqual(3);
			}
		);
	});
});
