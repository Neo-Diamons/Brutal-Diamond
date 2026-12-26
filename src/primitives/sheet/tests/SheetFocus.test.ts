import { page, userEvent } from 'vitest/browser';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { cleanup } from 'vitest-browser-svelte/pure';
import '#lib/styles/index.css';
import Harness from './harness/Sheet.test.svelte';
import { scrim, opener, state, panel } from './helpers';

describe('Sheet focus', () => {
	it('moves focus into the sheet when it opens', async () => {
		render(Harness);

		await opener().click();

		await expect.poll(() => panel().contains(document.activeElement)).toBe(true);
	});

	it('does not take focus when it starts open', async () => {
		render(Harness, { open: true });

		expect(panel().contains(document.activeElement)).toBe(false);
	});

	it('cancels the pending focus when it unmounts right after opening', async () => {
		const cancel = vi.spyOn(window, 'cancelAnimationFrame');
		render(Harness);

		await opener().click();
		cleanup();

		expect(cancel).toHaveBeenCalled();
		cancel.mockRestore();
	});

	it('takes focus again each time it opens', async () => {
		render(Harness);

		await opener().click();
		await userEvent.keyboard('{Escape}');
		await opener().click();

		await expect.poll(() => panel().contains(document.activeElement)).toBe(true);
	});
});

describe('Sheet focus restore', () => {
	it('returns focus to the opener when closed with Escape', async () => {
		render(Harness);

		await opener().click();
		await expect.poll(() => panel().contains(document.activeElement)).toBe(true);
		await userEvent.keyboard('{Escape}');

		await expect.element(opener()).toHaveFocus();
	});

	it('returns focus to the opener when the scrim is tapped', async () => {
		render(Harness);

		await opener().click();
		await scrim().click({ force: true });

		await expect.element(opener()).toHaveFocus();
	});

	it('does not take focus back from something the user focused outside the sheet', async () => {
		render(Harness);

		await opener().click();
		const other = document.createElement('button');
		document.body.append(other);
		other.focus();
		await userEvent.keyboard('{Escape}');

		expect(document.activeElement).toBe(other);
		other.remove();
	});

	it('does nothing when the sheet started open and was never opened by a user', async () => {
		render(Harness, { open: true });

		await userEvent.keyboard('{Escape}');

		expect(document.activeElement === document.body || document.activeElement === null).toBe(true);
	});

	it('returns focus again after a second open and close', async () => {
		render(Harness);

		await opener().click();
		await userEvent.keyboard('{Escape}');
		await opener().click();
		await userEvent.keyboard('{Escape}');

		await expect.element(opener()).toHaveFocus();
	});
});

describe('Sheet focus edge cases', () => {
	it('keeps the scrim out of the tab order', async () => {
		render(Harness, { open: true });

		expect(scrim().element().getAttribute('tabindex')).toBe('-1');
	});

	it('lets Tab reach the controls inside the open sheet', async () => {
		render(Harness, { open: true });
		await expect.poll(() => panel().tabIndex).toBe(-1);
		panel().focus();

		await userEvent.tab();

		await expect.element(page.getByRole('button', { name: 'Apply' })).toHaveFocus();
	});

	it('restores nothing when it was opened from a non-HTML element', async () => {
		const { rerender } = await render(Harness);
		const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
		svg.setAttribute('tabindex', '0');
		document.body.append(svg);
		svg.focus();
		expect(document.activeElement).toBe(svg);

		await rerender({ open: true });
		await expect.poll(() => panel().contains(document.activeElement)).toBe(true);
		await userEvent.keyboard('{Escape}');

		expect(svg.isConnected).toBe(true);
		expect(document.activeElement).toBe(document.body);
		svg.remove();
	});

	it('does not restore focus to an opener that was removed meanwhile', async () => {
		render(Harness);
		await opener().click();
		await expect.poll(() => panel().contains(document.activeElement)).toBe(true);
		opener().element().remove();

		await userEvent.keyboard('{Escape}');

		await expect.element(state()).toHaveTextContent('false');
		expect(document.activeElement).toBe(document.body);
	});
});
