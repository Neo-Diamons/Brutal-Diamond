import { cdp, page, userEvent } from 'vitest/browser';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { cleanup } from 'vitest-browser-svelte/pure';

import '#lib/styles/index.css';
import Harness from './harness/Sheet.test.svelte';
import Bare from './harness/SheetBare.test.svelte';
import Pair from './harness/SheetPair.test.svelte';
import Nested from './harness/SheetNested.test.svelte';

const sheet = () => page.getByRole('dialog', { name: 'Filters' });
const scrim = () => page.getByRole('button', { name: 'Close Filters' });
const opener = () => page.getByRole('button', { name: 'Open filters' });
const state = () => page.getByTestId('open');
const panel = () => document.querySelector('[role="dialog"]') as HTMLElement;

describe('Sheet visibility', () => {
	it('is hidden from assistive technology and the layout while closed', async () => {
		render(Harness);

		await expect.element(sheet()).not.toBeInTheDocument();
		await expect.element(scrim()).not.toBeInTheDocument();
		expect(panel().inert).toBe(true);
		expect(getComputedStyle(panel()).visibility).toBe('hidden');
	});

	it('keeps its content out of the tab order while closed', async () => {
		render(Harness);

		await userEvent.tab();
		await userEvent.tab();

		expect(panel().contains(document.activeElement)).toBe(false);
	});

	it('slides up from the bottom edge once opened', async () => {
		render(Harness);

		await opener().click();

		await expect.element(sheet()).toBeVisible();
		await expect
			.poll(() => Math.round(panel().getBoundingClientRect().bottom))
			.toBe(window.innerHeight);
		expect(panel().inert).toBe(false);
	});

	it('names the dialog and its scrim after its label', async () => {
		render(Harness, { open: true });

		await expect.element(sheet()).toBeVisible();
		await expect.element(scrim()).toBeInTheDocument();
	});

	it('opens again after it was closed', async () => {
		render(Harness);

		await opener().click();
		await userEvent.keyboard('{Escape}');
		await expect.element(state()).toHaveTextContent('false');
		await opener().click();

		await expect.element(state()).toHaveTextContent('true');
		await expect.element(sheet()).toBeVisible();
	});
});

describe('Sheet dismissal', () => {
	it('closes when the scrim is tapped', async () => {
		render(Harness, { open: true });

		await scrim().click({ force: true });

		await expect.element(state()).toHaveTextContent('false');
		await expect.element(sheet()).not.toBeInTheDocument();
	});

	it('closes with Escape', async () => {
		render(Harness, { open: true });

		await userEvent.keyboard('{Escape}');

		await expect.element(state()).toHaveTextContent('false');
	});

	it('ignores Escape while closed', async () => {
		render(Harness);

		await userEvent.keyboard('{Escape}');

		await expect.element(state()).toHaveTextContent('false');
	});

	it('ignores other keys', async () => {
		render(Harness, { open: true });

		await userEvent.keyboard('{Enter}a');

		await expect.element(state()).toHaveTextContent('true');
	});

	it('stays open when Escape was already handled by someone else', async () => {
		render(Harness, { open: true });
		const swallow = (event: KeyboardEvent) => event.preventDefault();
		window.addEventListener('keydown', swallow, true);

		await userEvent.keyboard('{Escape}');
		window.removeEventListener('keydown', swallow, true);

		await expect.element(state()).toHaveTextContent('true');
	});

	it('stays open when its own content is clicked', async () => {
		render(Harness, { open: true });

		await page.getByRole('button', { name: 'Apply' }).click();

		await expect.element(state()).toHaveTextContent('true');
	});
});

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

describe('Sheet placement and size', () => {
	it('covers the viewport when fixed', async () => {
		render(Harness, { open: true, fixed: true });

		expect(getComputedStyle(panel().parentElement!).position).toBe('fixed');
	});

	it('covers its positioned ancestor when not fixed', async () => {
		render(Harness, { open: true, fixed: false });
		const frame = page.getByTestId('frame').element().getBoundingClientRect();

		expect(getComputedStyle(panel().parentElement!).position).toBe('absolute');
		await expect
			.poll(() => Math.round(panel().getBoundingClientRect().bottom))
			.toBe(Math.round(frame.bottom));
	});

	it('clips the closed panel instead of overflowing its container', async () => {
		render(Harness, { fixed: false });

		expect(getComputedStyle(panel().parentElement!).overflow).toBe('clip');
	});

	it('caps its height and scrolls long content', async () => {
		render(Harness, { open: true, tall: true });

		await expect
			.poll(() => panel().getBoundingClientRect().height)
			.toBeLessThanOrEqual(window.innerHeight * 0.8 + 1);
		expect(panel().scrollHeight).toBeGreaterThan(panel().clientHeight);
		expect(getComputedStyle(panel()).overflowY).toBe('auto');
	});

	it('takes its maximum height from --sheet-max-height', async () => {
		render(Harness, { open: true, tall: true, style: '--sheet-max-height: 50%' });

		await expect
			.poll(() => panel().getBoundingClientRect().height)
			.toBeLessThanOrEqual(window.innerHeight * 0.5 + 1);
	});

	it('takes its height from --sheet-height', async () => {
		render(Harness, { open: true, style: '--sheet-height: 100%; --sheet-max-height: 100%' });

		await expect
			.poll(() => Math.round(panel().getBoundingClientRect().height))
			.toBe(window.innerHeight);
	});

	it('fills the whole height when full', async () => {
		render(Harness, { open: true, full: true });

		await expect
			.poll(() => Math.round(panel().getBoundingClientRect().height))
			.toBe(window.innerHeight);
	});

	it('scrolls long content inside a full sheet', async () => {
		render(Harness, { open: true, full: true, tall: true });

		await expect
			.poll(() => Math.round(panel().getBoundingClientRect().height))
			.toBe(window.innerHeight);
		expect(panel().scrollHeight).toBeGreaterThan(panel().clientHeight);
	});

	it('still closes with Escape when full', async () => {
		render(Harness, { open: true, full: true });

		await userEvent.keyboard('{Escape}');

		await expect.element(state()).toHaveTextContent('false');
	});

	it('sits above the page', async () => {
		render(Harness, { open: true });

		expect(Number(getComputedStyle(panel().parentElement!).zIndex)).toBeGreaterThanOrEqual(30);
	});
});

describe('Sheet attributes', () => {
	it('forwards its class and attributes to the panel', async () => {
		render(Harness, { open: true, class: 'custom' });

		expect(panel().classList.contains('custom')).toBe(true);
		expect(panel().getAttribute('data-extra')).toBe('yes');
	});

	it('keeps the dialog role and name even if attributes are forwarded', async () => {
		render(Harness, { open: true, class: 'custom' });

		expect(panel().getAttribute('role')).toBe('dialog');
		expect(panel().getAttribute('aria-label')).toBe('Filters');
	});

	it('is focusable by script but not part of the tab order itself', async () => {
		render(Harness, { open: true });

		expect(panel().tabIndex).toBe(-1);
	});
});

describe('Sheet without props', () => {
	it('is closed and empty when given only a label', async () => {
		render(Bare);

		expect(panel().inert).toBe(true);
		expect(panel().textContent?.trim()).toBe('');
		await expect.element(scrim()).not.toBeInTheDocument();
	});

	it('fills its positioned ancestor instead of the viewport by default', async () => {
		render(Bare);

		expect(getComputedStyle(panel().parentElement!).position).toBe('absolute');
	});
});

describe('Sheet with several instances', () => {
	it('closes every open sheet with a single Escape', async () => {
		render(Pair);

		await userEvent.keyboard('{Escape}');

		await expect.element(page.getByTestId('first')).toHaveTextContent('false');
		await expect.element(page.getByTestId('second')).toHaveTextContent('false');
	});

	it('closes only the sheet whose scrim is tapped', async () => {
		render(Pair);

		(page.getByRole('button', { name: 'Close First' }).element() as HTMLElement).click();

		await expect.element(page.getByTestId('first')).toHaveTextContent('false');
		await expect.element(page.getByTestId('second')).toHaveTextContent('true');
	});

	it('keeps an unrelated closed sheet closed when another one closes', async () => {
		render(Pair, { second: false });

		await userEvent.keyboard('{Escape}');

		await expect.element(page.getByTestId('first')).toHaveTextContent('false');
		await expect.element(page.getByTestId('second')).toHaveTextContent('false');
	});
});

describe('Sheet holding another overlay', () => {
	it('closes with Escape pressed inside a drawer it contains', async () => {
		render(Nested);
		page.getByRole('button', { name: 'More' }).element().focus();

		await userEvent.keyboard('{Escape}');

		await expect.element(page.getByTestId('open')).toHaveTextContent('false');
	});

	it('shows the content of the nested drawer while open', async () => {
		render(Nested);

		await expect.element(page.getByText('Details')).toBeVisible();
	});
});

describe('Sheet reduced motion', () => {
	afterEach(async () => {
		await cdp().send('Emulation.setEmulatedMedia', { features: [] });
	});

	it('shortens the slide when the user prefers reduced motion', async () => {
		await cdp().send('Emulation.setEmulatedMedia', {
			features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }]
		});
		render(Harness);
		const normal = parseFloat(getComputedStyle(panel()).transitionDuration);

		await cdp().send('Emulation.setEmulatedMedia', {
			features: [{ name: 'prefers-reduced-motion', value: 'reduce' }]
		});

		const reduced = parseFloat(getComputedStyle(panel()).transitionDuration);
		expect(normal).toBeGreaterThan(reduced);
		expect(reduced).toBeLessThanOrEqual(0.01);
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
