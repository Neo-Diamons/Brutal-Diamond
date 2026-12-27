import { page } from 'vitest/browser';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { createRawSnippet } from 'svelte';

import '#lib/styles/index.css';
import '#lib/testing/themes';
import { THEMES, setTheme } from '#lib/styles/theming/theme';
import { contrast } from '#lib/testing/contrast';
import AccordionItem from '#lib/primitives/accordion/AccordionItem.svelte';

vi.mock('#lib/utils/dev', { spy: true });

const text = (value: string) => createRawSnippet(() => ({ render: () => `<span>${value}</span>` }));

afterEach(() => {
	delete document.documentElement.dataset.theme;
	delete document.documentElement.dataset.mode;
});

describe.each(THEMES)('accordion legibility in the %s theme', (theme) => {
	it.each(['light', 'dark'] as const)('has readable header text in %s mode', async (mode) => {
		await setTheme(theme);
		document.documentElement.dataset.mode = mode;
		render(AccordionItem, { title: 'Step 1', 'data-testid': 'item', children: text('Details') });
		const summary = document.querySelector('summary')!;
		const item = page.getByTestId('item').element();

		const clear = 'rgba(0, 0, 0, 0)';
		const read = () => {
			const { color, backgroundColor } = getComputedStyle(summary);
			const { textDecorationLine } = getComputedStyle(summary.querySelector('.title')!);
			const behind = [backgroundColor, getComputedStyle(item).backgroundColor].find(
				(fill) => fill !== clear
			);
			const surface = behind ?? getComputedStyle(document.body).backgroundColor;
			return { look: `${backgroundColor} ${textDecorationLine}`, color, surface };
		};
		const readable = () => contrast(read().color, read().surface);
		const rest = read().look;
		expect(readable()).toBeGreaterThanOrEqual(4.5);

		await page.getByText('Step 1').hover();
		await expect.poll(() => read().look).not.toBe(rest);
		await expect.poll(readable).toBeGreaterThanOrEqual(4.5);
	});
});
