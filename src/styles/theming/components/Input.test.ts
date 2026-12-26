import { page } from 'vitest/browser';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';

import '#lib/styles/index.css';
import '#lib/testing/themes';
import { THEMES, setTheme } from '#lib/styles/theming/theme';
import Input from '#lib/primitives/form/input/Input.svelte';

describe('Input', () => {
	describe('revealable password', () => {
		it.each(THEMES)(
			'keeps the hover effect of the field while the pointer is on the button in the %s theme',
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
