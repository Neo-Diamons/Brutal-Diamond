import { describe, expect, it, onTestFinished } from 'vitest';
import { render } from 'vitest-browser-svelte';

import '#lib/styles/index.css';
import '#lib/styles/theming/themes/outline/index.css';
import { setTheme } from '#lib/styles/theming/theme';
import FlushHarness from '#lib/primitives/card/CardFooterFlushHarness.test.svelte';

describe('CardFooter flush in the outline theme', () => {
	it('draws one divider, without overlapping its buttons', async () => {
		await setTheme('outline');
		onTestFinished(() => {
			delete document.documentElement.dataset.theme;
		});
		render(FlushHarness);

		const buttons = [...document.querySelectorAll('.btn')];
		const [first, second] = buttons.map((button) => button.getBoundingClientRect());

		expect(first.right).toBeCloseTo(second.left, 1);
		expect(parseFloat(getComputedStyle(buttons[1]).borderLeftWidth)).toBe(0);
		expect(parseFloat(getComputedStyle(buttons[0]).borderRightWidth)).toBeGreaterThan(0);
	});
});
