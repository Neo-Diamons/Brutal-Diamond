import { page } from 'vitest/browser';
import { describe, expect } from 'vitest';
import { render } from 'vitest-browser-svelte';

import '#lib/styles/index.css';
import { readToken, traitTests } from '#lib/testing/themes';
import { tabTo } from '#lib/testing/focus';
import PanelHarness from '#lib/primitives/tabs/tests/harness/TabsPanel.test.svelte';

describe('a theme that outlines the focused tab panel', () => {
	const itTrait = traitTests(() => readToken('--tabs-panel-focus-shadow') === 'none');

	itTrait('draws an offset outline around a keyboard-focused tab panel', async () => {
		render(PanelHarness);
		const panel = page.getByRole('tabpanel').element() as HTMLElement;

		await tabTo(panel);

		const style = getComputedStyle(panel);
		expect(style.outlineStyle).toBe('solid');
		expect(style.outlineColor).not.toBe('rgba(0, 0, 0, 0)');
		expect(parseFloat(style.outlineOffset)).toBeGreaterThan(0);
		expect(style.boxShadow).toBe('none');
	});
});
