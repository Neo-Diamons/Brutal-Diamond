import { cdp, page } from 'vitest/browser';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';

import '#lib/styles/index.css';
import '#lib/styles/theming/themes/neo-brutalism/index.css';
import '#lib/styles/theming/themes/outline/index.css';
import '#lib/styles/theming/modes/dark.css';
import { MODES, THEMES, setMode, setTheme } from '#lib/styles/theming/theme';
import { contrast, token } from '#lib/testing/contrast';
import { setMessages } from '#lib/utils/messages.svelte';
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
			const arc = getComputedStyle(spinner().element()).borderTopColor;

			expect(contrast(arc, token('--bg-main'))).toBeGreaterThanOrEqual(1.5);
		});
	});
});
