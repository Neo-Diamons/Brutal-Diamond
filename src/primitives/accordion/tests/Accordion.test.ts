import { page, userEvent } from 'vitest/browser';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { createRawSnippet } from 'svelte';
import '#lib/styles/index.css';
import { hasFocusShadow, hidesDefaultRing, pinFocusTokens, tabTo } from '#lib/testing/focus';
import Accordion from '#lib/primitives/accordion/AccordionRoot.svelte';
import AccordionHarness from './harness/Accordion.test.svelte';
import AccordionItem from '#lib/primitives/accordion/AccordionItem.svelte';

vi.mock('#lib/utils/dev', { spy: true });

const text = (value: string) => createRawSnippet(() => ({ render: () => `<span>${value}</span>` }));

describe('Accordion', () => {
	it('closes the other items when one opens', async () => {
		render(AccordionHarness, {});

		await page.getByText('First').click();
		await page.getByText('Second').click();

		await expect.element(page.getByText('First body')).not.toBeVisible();
		await expect.element(page.getByText('Second body')).toBeVisible();
	});

	it('keeps several items open with multiple', async () => {
		render(AccordionHarness, { multiple: true });

		await page.getByText('First').click();
		await page.getByText('Second').click();

		await expect.element(page.getByText('First body')).toBeVisible();
		await expect.element(page.getByText('Second body')).toBeVisible();
	});

	it('reflects the open state in a bound value', async () => {
		render(AccordionHarness, {});

		await page.getByText('First').click();
		await expect.element(page.getByTestId('state')).toHaveTextContent('open-1=true open-2=false');
		await page.getByText('Second').click();
		await expect.element(page.getByTestId('state')).toHaveTextContent('open-1=false open-2=true');
	});

	it('merges a custom class', async () => {
		render(Accordion, { class: 'extra', 'data-testid': 'acc' });

		await expect.element(page.getByTestId('acc')).toHaveClass('extra', 'accordion');
	});
});

describe('AccordionItem', () => {
	it('underlines only the title on hover, not the content beside it', async () => {
		document.body.style.setProperty('--accordion-hover-decoration', 'underline');
		try {
			render(AccordionItem, { title: 'Step 1', aside: text('OK'), children: text('Details') });

			await page.getByText('Step 1').hover();

			const decoration = (element: Element) => getComputedStyle(element).textDecorationLine;
			expect(decoration(page.getByText('Step 1').element())).toBe('underline');
			expect(decoration(document.querySelector('summary')!)).toBe('none');
		} finally {
			document.body.style.removeProperty('--accordion-hover-decoration');
		}
	});

	it('keeps the rotated chevron inside an item without side padding', async () => {
		document.body.style.setProperty('--accordion-summary-padding', '0');
		try {
			render(AccordionItem, { title: 'Step 1', 'data-testid': 'item', children: text('Details') });

			const item = page.getByTestId('item').element().getBoundingClientRect();
			const chevron = document.querySelector('.chevron')!.getBoundingClientRect();
			expect(chevron.right).toBeLessThanOrEqual(item.right);
		} finally {
			document.body.style.removeProperty('--accordion-summary-padding');
		}
	});

	it('colours the chevron with --accordion-chevron-color', async () => {
		document.body.style.setProperty('--accordion-chevron-color', 'rgb(1, 2, 3)');
		try {
			render(AccordionItem, { title: 'Step 1', children: text('Details') });

			const chevron = document.querySelector('.chevron')!;
			expect(getComputedStyle(chevron).borderBottomColor).toBe('rgb(1, 2, 3)');
		} finally {
			document.body.style.removeProperty('--accordion-chevron-color');
		}
	});

	it('lifts the whole item and shows the focus shadow on keyboard focus', async () => {
		const unpin = pinFocusTokens();
		try {
			render(AccordionItem, { title: 'Step 1', children: text('Details') });
			const summary = document.querySelector('summary')!;
			const item = summary.parentElement!;
			expect(hasFocusShadow(item)).toBe(false);

			await tabTo(summary);

			await vi.waitFor(() => expect(hasFocusShadow(item)).toBe(true));
			await vi.waitFor(() => expect(getComputedStyle(item).transform).not.toBe('none'));
			expect(hidesDefaultRing(summary)).toBe(true);
		} finally {
			unpin();
		}
	});

	it('shows no focus shadow on a disabled item', async () => {
		const unpin = pinFocusTokens();
		try {
			render(AccordionItem, { title: 'Step 1', disabled: true, children: text('Details') });
			const summary = document.querySelector('summary')!;

			summary.focus();

			expect(hasFocusShadow(summary.parentElement!)).toBe(false);
		} finally {
			unpin();
		}
	});

	it('is collapsed by default', async () => {
		render(AccordionItem, { title: 'Step 1', children: text('Details') });

		await expect.element(page.getByText('Details')).not.toBeVisible();
	});

	it('can start open', async () => {
		render(AccordionItem, { title: 'Step 1', open: true, children: text('Details') });

		await expect.element(page.getByText('Details')).toBeVisible();
	});

	it('toggles on click', async () => {
		render(AccordionItem, { title: 'Step 1', children: text('Details') });

		await page.getByText('Step 1').click();
		await expect.element(page.getByText('Details')).toBeVisible();
		await page.getByText('Step 1').click();
		await expect.element(page.getByText('Details')).not.toBeVisible();
	});

	it('toggles from the keyboard', async () => {
		render(AccordionItem, { title: 'Step 1', children: text('Details') });

		await userEvent.tab();
		await userEvent.keyboard('{Enter}');
		await expect.element(page.getByText('Details')).toBeVisible();
	});

	it('renders the aside content in the header', async () => {
		render(AccordionItem, { title: 'Step 1', aside: text('OK'), children: text('Details') });

		await expect.element(page.getByText('OK')).toBeVisible();
	});

	it('merges a custom class', async () => {
		render(AccordionItem, {
			title: 'Step 1',
			class: 'extra',
			'data-testid': 'item',
			children: text('Details')
		});

		await expect.element(page.getByTestId('item')).toHaveClass('extra', 'item');
	});
});

describe('AccordionItem title', () => {
	it('renders a snippet as the title', async () => {
		render(AccordionItem, {
			title: createRawSnippet(() => ({ render: () => '<em>Rich title</em>' })),
			children: text('Details')
		});

		await expect.element(page.getByText('Rich title')).toBeVisible();
	});

	it('is not a heading by default', async () => {
		render(AccordionItem, { title: 'Step 1', children: text('Details') });

		expect(page.getByRole('heading').elements()).toHaveLength(0);
	});

	it.each([2, 3, 6] as const)('is a level %i heading with level', async (level) => {
		render(AccordionItem, { title: 'Step 1', level, children: text('Details') });

		await expect.element(page.getByRole('heading', { name: 'Step 1', level })).toBeVisible();
	});
});

describe('disabled AccordionItem', () => {
	it('does not open on click', async () => {
		render(AccordionItem, { title: 'Step 1', disabled: true, children: text('Details') });

		await page.getByText('Step 1').click({ force: true });
		await expect.element(page.getByText('Details')).not.toBeVisible();
	});

	it('does not open from the keyboard', async () => {
		render(AccordionItem, { title: 'Step 1', disabled: true, children: text('Details') });

		await userEvent.tab();
		await userEvent.keyboard('{Enter}');
		await expect.element(page.getByText('Details')).not.toBeVisible();
	});

	it('exposes aria-disabled', async () => {
		render(AccordionItem, {
			title: 'Step 1',
			disabled: true,
			children: text('Details')
		});

		expect(document.querySelector('summary')).toHaveAttribute('aria-disabled', 'true');
	});

	it('reverts a toggle made from the DOM', async () => {
		render(AccordionItem, { title: 'Step 1', disabled: true, children: text('Details') });
		const details = document.querySelector('details')!;

		details.open = true;

		await expect.poll(() => details.open).toBe(false);
	});

	it('can still start open', async () => {
		render(AccordionItem, {
			title: 'Step 1',
			disabled: true,
			open: true,
			children: text('Details')
		});

		await expect.element(page.getByText('Details')).toBeVisible();
	});
});
