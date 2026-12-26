import { page } from 'vitest/browser';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { flushSync } from 'svelte';

import FloatingHarness from './harness/Floating.test.svelte';

const panel = () => page.getByTestId('panel').element() as HTMLElement;
const isShown = () => panel().matches(':popover-open');

describe('floating', () => {
	it('stays hidden while open is false', () => {
		render(FloatingHarness, { open: false });

		expect(isShown()).toBe(false);
	});

	it('shows and hides the panel as open changes', async () => {
		render(FloatingHarness, { open: false });

		await page.getByRole('button', { name: 'Toggle' }).click();
		await expect.poll(isShown).toBe(true);

		await page.getByRole('button', { name: 'Toggle' }).click();
		await expect.poll(isShown).toBe(false);

		await page.getByRole('button', { name: 'Toggle' }).click();
		await expect.poll(isShown).toBe(true);
	});

	it('shows the panel when it starts open', () => {
		render(FloatingHarness, { open: true });

		expect(isShown()).toBe(true);
	});

	it('reports opening and closing with the panel', async () => {
		const onchange = vi.fn();
		render(FloatingHarness, { open: false, onchange });

		panel().showPopover();
		await expect.poll(() => onchange.mock.calls.length).toBe(1);
		panel().hidePopover();
		await expect.poll(() => onchange.mock.calls.length).toBe(2);

		expect(onchange).toHaveBeenNthCalledWith(1, true, panel());
		expect(onchange).toHaveBeenNthCalledWith(2, false, panel());
	});

	it('reports a close the browser made on its own', async () => {
		const onchange = vi.fn();
		render(FloatingHarness, { open: true, onchange });

		panel().hidePopover();

		await expect.poll(() => onchange.mock.calls.at(-1)?.[0]).toBe(false);
	});

	it('fades a copy out on close and removes it afterwards', async () => {
		document.documentElement.style.setProperty('--duration-overlay', '100ms');
		try {
			render(FloatingHarness, { open: true });
			flushSync();

			panel().hidePopover();

			expect(document.querySelector('[data-exit-copy]')).not.toBeNull();
			await expect
				.poll(() => document.querySelector('[data-exit-copy]'), { timeout: 2000 })
				.toBeNull();
		} finally {
			document.documentElement.style.removeProperty('--duration-overlay');
		}
	});

	it('grows only along the axis where the panel is beyond its anchor', async () => {
		document.documentElement.style.setProperty('--duration-overlay', '100ms');
		try {
			render(FloatingHarness, { open: true, beside: true, exitScale: 0.5 });

			await expect.poll(() => panel().style.getPropertyValue('--bd-panel-scale-x')).toBe('0.5');
			expect(panel().style.getPropertyValue('--bd-panel-scale-y')).toBe('1');
		} finally {
			document.documentElement.style.removeProperty('--duration-overlay');
		}
	});

	it('leaves no copy when motion is reduced', () => {
		document.documentElement.style.setProperty('--duration-overlay', '0s');
		try {
			render(FloatingHarness, { open: true });

			panel().hidePopover();

			expect(document.querySelector('[data-exit-copy]')).toBeNull();
		} finally {
			document.documentElement.style.removeProperty('--duration-overlay');
		}
	});

	it('stops reporting and syncing once the component is destroyed', async () => {
		const onchange = vi.fn();
		const view = await render(FloatingHarness, { open: false, onchange });
		const element = panel();

		await view.unmount();
		document.body.append(element);
		const toggled = () =>
			new Promise((resolve) => element.addEventListener('toggle', resolve, { once: true }));
		const shown = toggled();
		element.showPopover();
		await shown;
		const hidden = toggled();
		element.hidePopover();
		await hidden;

		expect(onchange).not.toHaveBeenCalled();
		expect(document.querySelector('[data-exit-copy]')).toBeNull();
		element.remove();
	});
});
