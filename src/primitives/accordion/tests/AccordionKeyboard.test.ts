import { page, userEvent } from 'vitest/browser';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { createRawSnippet } from 'svelte';
import '#lib/styles/index.css';
import { isDev } from '#lib/utils/dev';
import Accordion from '#lib/primitives/accordion/AccordionRoot.svelte';
import AccordionHarness from './harness/Accordion.test.svelte';

vi.mock('#lib/utils/dev', { spy: true });

describe('Accordion keyboard navigation', () => {
	const focused = () => document.activeElement?.textContent?.trim();

	it('moves focus to the next and previous header with the arrow keys', async () => {
		render(AccordionHarness, {});
		page.getByText('First').element().closest('summary')!.focus();

		await userEvent.keyboard('{ArrowDown}');
		expect(focused()).toBe('Second');
		await userEvent.keyboard('{ArrowUp}');
		expect(focused()).toBe('First');
	});

	it('wraps around at both ends', async () => {
		render(AccordionHarness, {});
		page.getByText('First').element().closest('summary')!.focus();

		await userEvent.keyboard('{ArrowUp}');
		expect(focused()).toBe('Second');
		await userEvent.keyboard('{ArrowDown}');
		expect(focused()).toBe('First');
	});

	it('jumps to the first and last header with Home and End', async () => {
		render(AccordionHarness, { multiple: true });
		page.getByText('Second').element().closest('summary')!.focus();

		await userEvent.keyboard('{End}');
		expect(focused()).toBe('Second');
		await userEvent.keyboard('{Home}');
		expect(focused()).toBe('First');
	});

	it('keeps an open item open while moving focus', async () => {
		render(AccordionHarness, { multiple: true });
		await page.getByText('First').click();
		await userEvent.keyboard('{ArrowDown}');

		expect(focused()).toBe('Second');
		await expect.element(page.getByText('First body')).toBeVisible();
	});

	it('leaves the keys alone on a disabled header', async () => {
		render(AccordionHarness, {});
		const third = page.getByText('Third').element().closest('summary')!;
		third.focus();

		await userEvent.keyboard('{ArrowUp}');

		expect(document.activeElement).toBe(third);
	});

	it('keeps the consumer keydown handler', async () => {
		const calls: string[] = [];
		render(Accordion, {
			onkeydown: (event: KeyboardEvent) => calls.push(event.key),
			children: createRawSnippet(() => ({ render: () => '<span>x</span>' }))
		});
		page
			.getByText('x')
			.element()
			.dispatchEvent(new KeyboardEvent('keydown', { key: 'a', bubbles: true }));

		expect(calls).toEqual(['a']);
	});
});

describe('Accordion expand and collapse all', () => {
	const bodies = ['First body', 'Second body'];

	it('opens every enabled item with expandAll', async () => {
		render(AccordionHarness, { multiple: true });

		await page.getByRole('button', { name: 'api expand' }).click();

		for (const body of bodies) await expect.element(page.getByText(body)).toBeVisible();
		await expect.element(page.getByText('Third body')).not.toBeVisible();
	});

	it('closes every item with collapseAll', async () => {
		render(AccordionHarness, { multiple: true });
		await page.getByRole('button', { name: 'api expand' }).click();

		await page.getByRole('button', { name: 'api collapse' }).click();

		for (const body of bodies) await expect.element(page.getByText(body)).not.toBeVisible();
	});

	it('updates bound open values', async () => {
		render(AccordionHarness, { multiple: true });

		await page.getByRole('button', { name: 'api expand' }).click();
		await expect.element(page.getByTestId('state')).toHaveTextContent('open-1=true open-2=true');
		await page.getByRole('button', { name: 'api collapse' }).click();
		await expect.element(page.getByTestId('state')).toHaveTextContent('open-1=false open-2=false');
	});

	it('warns in development when used without multiple', async () => {
		const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
		render(AccordionHarness, {});

		await page.getByRole('button', { name: 'api expand' }).click();

		expect(warn).toHaveBeenCalledWith(expect.stringContaining('multiple'));
		warn.mockRestore();
	});

	it('stays silent outside development', async () => {
		vi.mocked(isDev).mockReturnValueOnce(false);
		const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
		render(AccordionHarness, {});

		await page.getByRole('button', { name: 'api expand' }).click();

		expect(warn).not.toHaveBeenCalled();
		warn.mockRestore();
	});

	it('does nothing through the API without multiple', async () => {
		const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
		render(AccordionHarness, {});

		await page.getByRole('button', { name: 'api expand' }).click();
		await expect.element(page.getByText('Second body')).not.toBeVisible();
		warn.mockRestore();
	});
});
