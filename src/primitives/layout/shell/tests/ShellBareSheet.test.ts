import { page } from 'vitest/browser';
import { afterEach, describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';

import '#lib/styles/index.css';
import '#lib/styles/theming/themes/modern/index.css';
import Harness from './harness/ShellBareSheet.test.svelte';

afterEach(() => {
	document.documentElement.removeAttribute('data-theme');
});

describe('a bare Sheet in a shell with a navbar', () => {
	it.each(['neo-brutalism', 'modern'])(
		'stays clear of the navbar in the %s theme',
		async (theme) => {
			document.documentElement.dataset.theme = theme;
			render(Harness);

			const panel = page.getByRole('dialog', { name: 'Filters' }).element();
			const bar = page.getByRole('navigation', { name: 'Quick links' }).element();

			await expect
				.poll(() => panel.getBoundingClientRect().bottom - bar.getBoundingClientRect().top)
				.toBeLessThanOrEqual(0.5);
		}
	);

	it.each(['neo-brutalism', 'modern'])(
		'never draws a closing sheet under the navbar in the %s theme',
		async (theme) => {
			document.documentElement.dataset.theme = theme;
			const view = await render(Harness, { open: true });
			const panel = page.getByRole('dialog', { name: 'Filters' }).element() as HTMLElement;
			const bar = page.getByRole('navigation', { name: 'Quick links' }).element();
			await expect
				.poll(() => panel.getBoundingClientRect().bottom - bar.getBoundingClientRect().top)
				.toBeLessThanOrEqual(0.5);

			await view.rerender({ open: false });
			await expect.poll(() => getComputedStyle(panel).clipPath).toContain('100%');

			const animations = panel.getAnimations();
			animations.forEach((animation) => animation.pause());
			for (const progress of [0, 0.25, 0.5, 0.75]) {
				animations.forEach((animation) => {
					animation.currentTime = progress * Number(animation.effect!.getTiming().duration);
				});
				const box = panel.getBoundingClientRect();
				const inset = getComputedStyle(panel).clipPath.match(/inset\(\S+ \S+ ([\d.]+)/);
				const cut = (Number(inset?.[1] ?? 0) / 100) * box.height;
				expect(box.bottom - cut).toBeLessThanOrEqual(bar.getBoundingClientRect().top + 0.5);
			}
		}
	);

	it('starts closed on load when the sidebar is not given its own open', async () => {
		render(Harness, { sidebar: true, shellOpen: true });

		await expect
			.poll(() => document.querySelector('[role="dialog"]')?.hasAttribute('inert'))
			.toBe(true);
		await new Promise((resolve) => setTimeout(resolve, 300));
		expect(document.querySelector('[role="dialog"]')!.hasAttribute('inert')).toBe(true);
	});
});
