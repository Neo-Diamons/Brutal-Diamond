import { cdp, page } from 'vitest/browser';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';

import '#lib/styles/index.css';
import '#lib/testing/themes';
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

		it('stands out from the surface through its border or its track', async () => {
			render(Progress, { value: 50 });
			const style = getComputedStyle(bar().element());
			const surface = token('--bg-main');

			if (parseFloat(style.borderTopWidth) > 0) {
				expect(contrast(style.borderTopColor, surface)).toBeGreaterThanOrEqual(3);
			} else {
				expect(contrast(style.backgroundColor, surface)).toBeGreaterThan(1.1);
			}
		});
	});
});
