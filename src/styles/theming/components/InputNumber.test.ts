import { page } from 'vitest/browser';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';

import '#lib/styles/index.css';
import { setTheme } from '#lib/styles/theming/theme';
import InputNumber from '#lib/primitives/form/input-number/InputNumber.svelte';

describe('InputNumber', () => {
	describe('stepper', () => {
		it('keeps the field raised while the pointer is over a button', async () => {
			await setTheme('neo-brutalism');
			render(InputNumber, { label: 'Qty' });
			const input = page.getByRole('spinbutton', { name: 'Qty' });
			const control = input.element().closest('.surface') as HTMLElement;
			const before = control.getBoundingClientRect().left;

			await input.hover();
			await expect
				.poll(() => Math.round(control.getBoundingClientRect().left - before))
				.not.toBe(0);
			await expect.poll(() => control.getAnimations().length).toBe(0);
			const raised = control.getBoundingClientRect().left;

			await page.getByRole('button', { name: 'Increase' }).hover();
			await expect.poll(() => control.getAnimations().length).toBe(0);

			expect(control.getBoundingClientRect().left).toBe(raised);
		});
	});
});
