import '#lib/styles/theming/font';
import '#lib/styles/index.css';
import { page, userEvent } from 'vitest/browser';
import { describe, expect, it, onTestFinished, vi } from 'vitest';

import { TYPEAHEAD_DELAY } from '#lib/primitives/utils/typeahead';
import { render } from 'vitest-browser-svelte';

import Harness from './SelectKeysHarness.test.svelte';

const trigger = () => page.getByRole('combobox', { name: 'Fruit' });
const activeOption = () => {
	const id = trigger().element().getAttribute('aria-activedescendant');
	return id ? document.getElementById(id)?.textContent?.trim() : undefined;
};

async function openWithClick() {
	await trigger().click();
	await expect.element(trigger()).toHaveAttribute('aria-expanded', 'true');
}

describe('Select.Trigger keyboard', () => {
	it('opens on ArrowDown without moving past the first item', async () => {
		render(Harness);
		trigger().element().focus();

		await userEvent.keyboard('{ArrowDown}');

		await expect.element(trigger()).toHaveAttribute('aria-expanded', 'true');
		await expect.poll(activeOption).toBe('Apple');
	});

	it('opens on ArrowUp and starts on the first item', async () => {
		render(Harness);
		trigger().element().focus();

		await userEvent.keyboard('{ArrowUp}');

		await expect.element(trigger()).toHaveAttribute('aria-expanded', 'true');
		await expect.poll(activeOption).toBe('Apple');
	});

	it('moves back up and stops at the first item', async () => {
		render(Harness);
		await openWithClick();

		await userEvent.keyboard('{ArrowDown}{ArrowDown}');
		await expect.poll(activeOption).toBe('Cherry');
		await userEvent.keyboard('{ArrowUp}');
		await expect.poll(activeOption).toBe('Banana');
		await userEvent.keyboard('{ArrowUp}{ArrowUp}{ArrowUp}');

		await expect.poll(activeOption).toBe('Apple');
	});

	it('stops at the last enabled item instead of wrapping or landing on a disabled one', async () => {
		render(Harness);
		await openWithClick();

		await userEvent.keyboard('{End}{ArrowDown}');

		await expect.poll(activeOption).toBe('elder');
	});

	it('jumps to the last enabled item with End and back with Home', async () => {
		render(Harness);
		await openWithClick();

		await userEvent.keyboard('{End}');
		await expect.poll(activeOption).toBe('elder');
		await userEvent.keyboard('{Home}');

		await expect.poll(activeOption).toBe('Apple');
	});

	it('opens on Home and End without choosing anything', async () => {
		const onchange = vi.fn();
		render(Harness, { onchange });
		trigger().element().focus();

		await userEvent.keyboard('{End}');

		await expect.element(trigger()).toHaveAttribute('aria-expanded', 'true');
		expect(onchange).not.toHaveBeenCalled();
	});

	it('opens on Enter and chooses the highlighted item on the next Enter', async () => {
		const onchange = vi.fn();
		render(Harness, { onchange });
		trigger().element().focus();

		await userEvent.keyboard('{Enter}');
		await expect.element(trigger()).toHaveAttribute('aria-expanded', 'true');
		expect(onchange).not.toHaveBeenCalled();
		await userEvent.keyboard('{ArrowDown}{Enter}');

		await expect.element(trigger()).toHaveTextContent('Banana');
		expect(onchange).toHaveBeenCalledExactlyOnceWith('banana');
	});

	it('chooses the highlighted item with Space', async () => {
		render(Harness);
		trigger().element().focus();

		await userEvent.keyboard(' ');
		await expect.element(trigger()).toHaveAttribute('aria-expanded', 'true');
		await userEvent.keyboard('{ArrowDown} ');

		await expect.element(trigger()).toHaveTextContent('Banana');
		await expect.element(trigger()).toHaveAttribute('aria-expanded', 'false');
	});

	it('closes on Tab, lets focus move on and keeps the previous choice', async () => {
		render(Harness, { value: 'cherry' });
		await openWithClick();
		await userEvent.keyboard('{Home}');

		await userEvent.tab();

		await expect.element(trigger()).toHaveAttribute('aria-expanded', 'false');
		await expect.element(page.getByRole('button', { name: 'After' })).toHaveFocus();
		await expect.element(trigger()).toHaveTextContent('Cherry');
	});

	it('gives focus back to the trigger after Escape', async () => {
		render(Harness);
		await openWithClick();

		await userEvent.keyboard('{Escape}');

		await expect.element(trigger()).toHaveFocus();
	});

	it('highlights the chosen item when reopened', async () => {
		render(Harness, { value: 'banana' });

		await openWithClick();

		await expect.poll(activeOption).toBe('Banana');
	});

	it('closes when focus moves to an element outside the select', async () => {
		render(Harness);
		await openWithClick();

		page.getByRole('button', { name: 'After' }).element().focus();

		await expect.element(trigger()).toHaveAttribute('aria-expanded', 'false');
	});

	it('does not close when an item is pressed before it is chosen', async () => {
		render(Harness);
		await openWithClick();

		await page.getByRole('option', { name: 'Banana' }).click();

		await expect.element(trigger()).toHaveTextContent('Banana');
		await expect.element(trigger()).toHaveFocus();
	});

	it('closes with a second click on the trigger', async () => {
		render(Harness);
		await openWithClick();

		await trigger().click();

		await expect.element(trigger()).toHaveAttribute('aria-expanded', 'false');
	});

	it('calls onchange only when the value actually changes', async () => {
		const onchange = vi.fn();
		render(Harness, { value: 'apple', onchange });

		await openWithClick();
		await page.getByRole('option', { name: 'Apple' }).click();
		await trigger().click();
		await page.getByRole('option', { name: 'Cherry' }).click();

		expect(onchange).toHaveBeenCalledExactlyOnceWith('cherry');
	});

	it('follows the pointer with the highlight but ignores disabled items', async () => {
		render(Harness);
		await openWithClick();

		await page.getByRole('option', { name: 'Cherry' }).hover();
		await expect.poll(activeOption).toBe('Cherry');
		await page.getByRole('option', { name: 'Date' }).hover({ force: true });

		await expect.poll(activeOption).toBe('Cherry');
	});

	it('leaves the list closed when the trigger click is prevented', async () => {
		render(Harness, { blockClick: true });

		await trigger().click();

		await expect.element(trigger()).toHaveAttribute('aria-expanded', 'false');
	});

	it('ignores navigation keys the consumer prevented', async () => {
		render(Harness, { blockKey: true });
		trigger().element().focus();

		await userEvent.keyboard('{ArrowDown}a');

		await expect.element(trigger()).toHaveAttribute('aria-expanded', 'false');
	});

	it('does not choose an item whose click was prevented', async () => {
		const onchange = vi.fn();
		render(Harness, { blockItem: true, onchange });
		await openWithClick();

		await page.getByRole('option', { name: 'Apple' }).click();

		expect(onchange).not.toHaveBeenCalled();
		await expect.element(trigger()).toHaveTextContent('Pick one');
	});

	it('does not treat modified letters as typeahead', async () => {
		render(Harness);
		trigger().element().focus();

		await userEvent.keyboard('{Control>}b{/Control}');

		await expect.element(trigger()).toHaveAttribute('aria-expanded', 'false');
	});

	it('does not open for a typed letter that matches nothing', async () => {
		render(Harness);
		trigger().element().focus();

		await userEvent.keyboard('z');

		await expect.element(trigger()).toHaveAttribute('aria-expanded', 'false');
	});
});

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
