import { cdp, page } from 'vitest/browser';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';

import '#lib/styles/index.css';
import '#lib/styles/theming/themes/neo-brutalism/index.css';
import '#lib/styles/theming/themes/outline/index.css';
import '#lib/styles/theming/modes/dark.css';
import { MODES, THEMES, setMode, setTheme } from '#lib/styles/theming/theme';
import { contrast, token } from '#lib/testing/contrast';
import Progress from '#lib/primitives/progress/Progress.svelte';

const bar = () => page.getByRole('progressbar');

afterEach(async () => {
	delete document.documentElement.dataset.theme;
	delete document.documentElement.dataset.mode;
	await cdp().send('Emulation.setEmulatedMedia', { features: [] });
});

describe.each(THEMES)('Progress in the %s theme', (theme) => {
	describe.each(MODES)('and the %s mode', (mode) => {
		beforeEach(async () => {
			await setTheme(theme);
			await setMode(mode);
		});

		it('shows its fill against its track', async () => {
			render(Progress, { value: 50 });
			const element = bar().element();
			const fill = getComputedStyle(element.firstElementChild!).backgroundColor;
			const track = getComputedStyle(element).backgroundColor;

			expect(contrast(fill, track)).toBeGreaterThanOrEqual(1.5);
		});

		it('shows its border against the surface', async () => {
			render(Progress, { value: 50 });

			expect(contrast(token('--color-line'), token('--bg-main'))).toBeGreaterThanOrEqual(3);
		});
	});
});
