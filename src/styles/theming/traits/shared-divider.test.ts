import { describe, expect } from 'vitest';
import { render } from 'vitest-browser-svelte';

import '#lib/styles/index.css';
import { readToken, traitTests } from '#lib/testing/themes';
import FlushHarness from '#lib/primitives/card/tests/harness/CardFooterFlush.test.svelte';

describe('a theme whose flush card buttons share a divider', () => {
	const itTrait = traitTests(
		() => readToken('--card-footer-divider-start-border') === readToken('--border-none')
	);

	itTrait('draws one divider, without overlapping its buttons', async () => {
		render(FlushHarness);

		const buttons = [...document.querySelectorAll('.btn')];
		const [first, second] = buttons.map((button) => button.getBoundingClientRect());

		expect(first.right).toBeCloseTo(second.left, 1);
		expect(parseFloat(getComputedStyle(buttons[1]).borderLeftWidth)).toBe(0);
		expect(parseFloat(getComputedStyle(buttons[0]).borderRightWidth)).toBeGreaterThan(0);
	});
});
