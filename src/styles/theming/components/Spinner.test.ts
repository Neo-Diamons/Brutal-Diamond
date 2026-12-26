import { cdp, page } from 'vitest/browser';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';

import '#lib/styles/index.css';
import '#lib/testing/themes';
import { MODES, THEMES, setMode, setTheme } from '#lib/styles/theming/theme';
import { contrast, token } from '#lib/testing/contrast';
import { setMessages } from '#lib/utils/i18n/messages.svelte';
import Spinner from '#lib/primitives/spinner/Spinner.svelte';

const spinner = () => page.getByRole('status');

afterEach(async () => {
	setMessages({});
	delete document.documentElement.dataset.theme;
	delete document.documentElement.dataset.mode;
	await cdp().send('Emulation.setEmulatedMedia', { features: [] });
});

describe.each(THEMES)('Spinner in the %s theme', (theme) => {
	describe.each(MODES)('and the %s mode', (mode) => {
		beforeEach(async () => {
			await setTheme(theme);
			await setMode(mode);
		});

		it('keeps its arc visible against the surface', async () => {
			render(Spinner);
			const style = getComputedStyle(spinner().element());
			const arc = [style.borderTopColor, style.borderRightColor].find(
				(color) => color !== 'rgba(0, 0, 0, 0)'
			)!;

			expect(contrast(arc, token('--bg-main'))).toBeGreaterThanOrEqual(1.5);
		});
	});
});
