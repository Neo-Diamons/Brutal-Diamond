import { page, userEvent } from 'vitest/browser';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import '#lib/styles/index.css';
import Harness from './harness/Sheet.test.svelte';
import Bare from './harness/SheetBare.test.svelte';
import Pair from './harness/SheetPair.test.svelte';
import Nested from './harness/SheetNested.test.svelte';
import { scrim, opener, state, panel } from './helpers';

const sheet = () => page.getByRole('dialog', { name: 'Filters' });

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
