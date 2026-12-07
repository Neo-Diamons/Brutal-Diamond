import '../../../styles/theming/font';
import '../../../styles/index.css';
import { page, userEvent } from 'vitest/browser';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';

import Harness from './ComboboxEventsHarness.test.svelte';

const field = () => input().element() as HTMLInputElement;
const input = () => page.getByRole('combobox', { name: 'Produce' });
const activeOption = () => {
	const id = input().element().getAttribute('aria-activedescendant');
	return id ? document.getElementById(id)?.textContent?.trim() : undefined;
};

describe('Combobox keyboard', () => {
	it('highlights the first match while typing and picks it with Enter', async () => {
		const onchange = vi.fn();
		render(Harness, { onchange });
		await input().click();

		await userEvent.keyboard('ap');
		expect(activeOption()).toBe('Apple');
		await userEvent.keyboard('r');
		await expect.poll(activeOption).toBe('Apricot');
		await userEvent.keyboard('{Enter}');

		await expect.element(input()).toHaveValue('Apricot');
		expect(onchange).toHaveBeenCalledExactlyOnceWith('apricot');
	});

	it('does not choose anything on Enter when nothing matches', async () => {
		const onchange = vi.fn();
		render(Harness, { onchange });
		await input().click();

		await userEvent.keyboard('zzz{Enter}');

		expect(onchange).not.toHaveBeenCalled();
		expect(activeOption()).toBeUndefined();
		await expect.element(input()).toHaveAttribute('aria-expanded', 'true');
	});

	it('shows a matching disabled item but never highlights or picks it', async () => {
		const onchange = vi.fn();
		render(Harness, { onchange });
		await input().click();

		await userEvent.keyboard('cher');
		await userEvent.keyboard('{Enter}');

		await expect.element(page.getByRole('option', { name: 'Cherry' })).toBeVisible();
		expect(activeOption()).toBeUndefined();
		expect(onchange).not.toHaveBeenCalled();
	});

	it('matches without regard to case', async () => {
		render(Harness);
		await input().click();

		await userEvent.keyboard('BAN');

		await expect.element(page.getByRole('option', { name: 'Banana' })).toBeVisible();
		await expect.element(page.getByRole('option', { name: 'Apple' })).not.toBeInTheDocument();
	});

	it('types spaces into the field instead of choosing', async () => {
		const onchange = vi.fn();
		render(Harness, { onchange });
		await input().click();

		await userEvent.keyboard('a b');

		await expect.element(input()).toHaveValue('a b');
		expect(onchange).not.toHaveBeenCalled();
	});

	it('keeps Home and End for the caret', async () => {
		render(Harness);
		await input().click();
		await userEvent.keyboard('ap');
		const before = activeOption();

		await userEvent.keyboard('{Home}');
		expect(field().selectionStart).toBe(0);
		await userEvent.keyboard('{End}');

		expect(field().selectionStart).toBe(2);
		expect(activeOption()).toBe(before);
		await expect.element(input()).toHaveAttribute('aria-expanded', 'true');
	});

	it('opens on ArrowDown when closed and clamps at the first item on ArrowUp', async () => {
		render(Harness);
		input().element().focus();

		await userEvent.keyboard('{ArrowDown}');
		await expect.element(input()).toHaveAttribute('aria-expanded', 'true');
		await userEvent.keyboard('{ArrowUp}{ArrowUp}');

		expect(activeOption()).toBe('Apple');
		await userEvent.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}{ArrowDown}');
		expect(activeOption()).toBe('Banana');
	});

	it('closes on Tab and moves focus on', async () => {
		render(Harness);
		await input().click();

		await userEvent.tab();

		await expect.element(input()).toHaveAttribute('aria-expanded', 'false');
		await expect.element(input()).not.toHaveFocus();
	});

	it('keeps the list open and the text when clicked again', async () => {
		render(Harness);
		await input().click();
		await userEvent.keyboard('ap');

		await input().click();

		await expect.element(input()).toHaveAttribute('aria-expanded', 'true');
		await expect.element(input()).toHaveValue('ap');
	});

	it('selects the whole text on focus so the next letter replaces it', async () => {
		render(Harness, { value: 'banana' });

		input().element().focus();

		const text = field();
		expect(text.selectionStart).toBe(0);
		expect(text.selectionEnd).toBe('Banana'.length);
	});

	it('keeps the previous choice when typing then leaving', async () => {
		const onchange = vi.fn();
		render(Harness, { value: 'banana', onchange });
		await input().click();

		await userEvent.keyboard('ap');
		await userEvent.tab();

		await expect.element(input()).toHaveValue('Banana');
		expect(onchange).not.toHaveBeenCalled();
	});

	it('does nothing the consumer prevented', async () => {
		render(Harness, { block: true, value: 'banana' });

		await input().click();
		await userEvent.keyboard('ap{ArrowDown}');

		await expect.element(input()).toHaveAttribute('aria-expanded', 'false');
		await expect.element(input()).toHaveValue('Banana');
	});

	it('has nothing to move through while nothing matches, then recovers', async () => {
		render(Harness);
		await input().click();
		await userEvent.keyboard('zzz');

		await userEvent.keyboard('{ArrowDown}{ArrowUp}');
		expect(activeOption()).toBeUndefined();
		await userEvent.keyboard('{Backspace>3/}');

		await expect.poll(activeOption).toBe('Apple');
		await userEvent.keyboard('{ArrowDown}');
		expect(activeOption()).toBe('Apricot');
	});
});
