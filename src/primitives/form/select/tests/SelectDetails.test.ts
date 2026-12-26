import '@fontsource-variable/karla';
import '#lib/styles/index.css';
import { page, userEvent } from 'vitest/browser';
import { describe, expect, it, onTestFinished, vi } from 'vitest';
import { TYPEAHEAD_DELAY } from '#lib/utils/keyboard/typeahead';
import { render } from 'vitest-browser-svelte';
import Harness from './harness/SelectKeys.test.svelte';
import { trigger, openWithClick } from './helpers';

describe('Select.Root details', () => {
	it('shows an item without content or label as its value', async () => {
		render(Harness);
		await openWithClick();

		await expect.element(page.getByRole('option', { name: 'elder' })).toBeVisible();
	});

	it('shows the value of an item without label when chosen', async () => {
		render(Harness);
		await openWithClick();

		await page.getByRole('option', { name: 'elder' }).click();

		await expect.element(trigger()).toHaveTextContent('elder');
	});

	it('renders an empty trigger when it has neither a value nor a placeholder', async () => {
		render(Harness, { bare: true });

		const bare = page.getByRole('combobox', { name: 'Bare fruit' });

		expect(bare.element().textContent?.trim()).toBe('');
	});

	it('leaves the list unnamed when the root has no label', async () => {
		render(Harness, { bare: true });
		await page.getByRole('combobox', { name: 'Bare fruit' }).click();

		const list = document.querySelector('[role="listbox"]')!;

		expect(list.hasAttribute('aria-labelledby')).toBe(false);
		expect(document.querySelector('label')).toBeNull();
	});

	it('ignores keys sent to a disabled select', async () => {
		const onchange = vi.fn();
		render(Harness, { disabled: true, onchange });
		const button = trigger().element();

		for (const key of ['ArrowDown', 'Enter', 'a']) {
			button.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
		}

		await expect.element(trigger()).toHaveAttribute('aria-expanded', 'false');
		expect(onchange).not.toHaveBeenCalled();
	});
});

describe('Select.Root focus and timing', () => {
	it('keeps the list open while focus moves to something inside it', async () => {
		render(Harness, { withButton: true });
		await openWithClick();

		page.getByRole('button', { name: 'Inner' }).element().focus();

		await expect.element(trigger()).toHaveAttribute('aria-expanded', 'true');
	});

	it('brings focus back to the trigger when an item is chosen from inside the list', async () => {
		render(Harness, { withButton: true });
		await openWithClick();
		page.getByRole('button', { name: 'Inner' }).element().focus();

		document.querySelector<HTMLElement>('[data-value="fig"]')!.click();

		await expect.element(trigger()).toHaveAttribute('aria-expanded', 'false');
		await expect.element(trigger()).toHaveFocus();
	});

	it('toggles with Space again once the typeahead delay has passed', async () => {
		vi.useFakeTimers({ toFake: ['Date'] });
		onTestFinished(() => {
			vi.useRealTimers();
		});
		render(Harness);
		trigger().element().focus();
		await userEvent.keyboard('b');
		await expect.element(trigger()).toHaveAttribute('aria-expanded', 'true');
		vi.advanceTimersByTime(TYPEAHEAD_DELAY + 1);

		await userEvent.keyboard(' ');

		await expect.element(trigger()).toHaveTextContent('Banana');
		await expect.element(trigger()).toHaveAttribute('aria-expanded', 'false');
	});

	it('keeps a space inside the search while the user is still typing', async () => {
		render(Harness);
		trigger().element().focus();

		await userEvent.keyboard('b ');

		await expect.element(trigger()).toHaveAttribute('aria-expanded', 'true');
		await expect.element(trigger()).toHaveTextContent('Pick one');
	});
});
