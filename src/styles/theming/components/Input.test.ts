import { page } from 'vitest/browser';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { createRawSnippet } from 'svelte';

import '#lib/styles/index.css';
import { setTheme } from '#lib/styles/theming/theme';
import Input from '#lib/primitives/form/input/Input.svelte';

describe('Input', () => {
	describe('icon', () => {
		const icon = createRawSnippet(() => ({
			render: () => '<svg data-testid="glyph" viewBox="0 0 24 24"></svg>'
		}));

		it.each(['hover', 'focus'] as const)(
			'moves the icon with the field on %s in neo-brutalism',
			async (action) => {
				await setTheme('neo-brutalism');
				render(Input, { label: 'Search', icon });
				const input = page.getByRole('textbox', { name: 'Search' });
				const glyph = page.getByTestId('glyph').element();
				const inputBefore = input.element().getBoundingClientRect();
				const glyphBefore = glyph.getBoundingClientRect();

				if (action === 'hover') await input.hover();
				else await input.click();

				const shift = (element: Element, before: DOMRect) =>
					Math.round(element.getBoundingClientRect().left - before.left);

				await expect.poll(() => shift(input.element(), inputBefore)).not.toBe(0);
				await expect
					.poll(() => shift(glyph, glyphBefore))
					.toBe(shift(input.element(), inputBefore));
				await setTheme('base');
			}
		);
	});

	describe('revealable password', () => {
		it.each(['neo-brutalism', 'outline'] as const)(
			'keeps the hover effect of the field while the pointer is on the button in %s',
			async (theme) => {
				await setTheme(theme);
				render(Input, { label: 'Token', type: 'password', revealable: true });
				const input = page.getByLabelText('Token');
				const read = async () => {
					const element = input.element();
					await expect
						.poll(() => element.parentElement!.getAnimations({ subtree: true }).length)
						.toBe(0);
					return [
						getComputedStyle(element.parentElement!).transform,
						getComputedStyle(element).boxShadow
					];
				};

				await input.hover();
				const onField = await read();
				await page.getByRole('button', { name: 'Show password' }).hover();

				expect(await read()).toEqual(onField);
			}
		);
	});
});
