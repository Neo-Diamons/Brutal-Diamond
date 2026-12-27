import '@fontsource-variable/karla';
import '#lib/styles/index.css';
import { page, userEvent } from 'vitest/browser';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';

import Harness from './harness/SelectCustom.test.svelte';
import SizeHarness from './harness/SelectSize.test.svelte';
import SelectNative from '#lib/primitives/form/select/SelectNative.svelte';

const trigger = () => page.getByRole('combobox', { name: 'Status' });

describe('Select.Root with parts', () => {
	it('keeps a transparent outline on the active option for forced-colours mode', async () => {
		render(Harness);
		(trigger().element() as HTMLElement).focus();
		await userEvent.keyboard('{ArrowDown}');

		const active = document.querySelector('[role="option"][data-active]')!;
		const style = getComputedStyle(active);
		expect(style.outlineStyle).toBe('solid');
		expect(style.outlineColor).toBe('rgba(0, 0, 0, 0)');
	});

	it('blocks form validation until a value is chosen when required', async () => {
		render(Harness, { required: true });
		const field = document.querySelector<HTMLInputElement>('input[name="status"]');

		expect(field?.checkValidity()).toBe(false);

		await trigger().click();
		await page.getByRole('option', { name: /221 All/ }).click();

		expect(field?.checkValidity()).toBe(true);
	});

	it('keeps the separator under the chosen item', async () => {
		render(Harness, { value: 'all' });
		await trigger().click();

		const chosen = page.getByRole('option', { name: /221 All/ }).element();

		expect(getComputedStyle(chosen).borderBlockEndColor).not.toBe('rgba(0, 0, 0, 0)');
	});

	it('does not make a scrolling container scroll when open', async () => {
		render(Harness);
		const field = document.querySelector('.field-group') as HTMLElement;
		const frame = document.body.appendChild(document.createElement('div'));
		frame.style.cssText = 'height: 6rem; overflow: auto';
		frame.appendChild(field);

		try {
			await expect.poll(() => frame.scrollHeight).toBe(frame.clientHeight);

			await trigger().click();
			await expect.poll(() => frame.scrollHeight).toBe(frame.clientHeight);
		} finally {
			frame.remove();
		}
	});

	it('names the list after the field label', async () => {
		render(Harness);

		await expect
			.element(page.getByRole('listbox', { name: 'Status', includeHidden: true }))
			.toBeInTheDocument();
	});

	it('shows the placeholder and starts closed', async () => {
		render(Harness);

		await expect.element(trigger()).toHaveTextContent('Pick one');
		await expect.element(trigger()).toHaveAttribute('aria-expanded', 'false');
		await expect.element(page.getByRole('option')).not.toBeInTheDocument();
	});

	it('opens on click and shows rich items', async () => {
		render(Harness);

		await trigger().click();

		await expect.element(trigger()).toHaveAttribute('aria-expanded', 'true');
		await expect.element(page.getByRole('option', { name: /221 All/ })).toBeVisible();
	});

	it('picks an item, closes, and shows its label', async () => {
		const onchange = vi.fn();
		render(Harness, { onchange });

		await trigger().click();
		await page.getByRole('option', { name: /175 Reading/ }).click();

		await expect.element(trigger()).toHaveTextContent('Reading');
		await expect.element(page.getByTestId('value')).toHaveTextContent('reading');
		await expect.element(trigger()).toHaveAttribute('aria-expanded', 'false');
		expect(onchange).toHaveBeenCalledExactlyOnceWith('reading');
		expect(document.querySelector<HTMLInputElement>('input[name="status"]')?.value).toBe('reading');
	});

	it('marks the chosen item as selected', async () => {
		render(Harness, { value: 'all' });

		await trigger().click();

		await expect
			.element(page.getByRole('option', { name: /All/ }))
			.toHaveAttribute('aria-selected', 'true');
	});

	it('is driven by the keyboard and skips disabled items', async () => {
		render(Harness);

		await trigger().click();
		await userEvent.keyboard('{ArrowDown}{ArrowDown}{Enter}');

		await expect.element(page.getByTestId('value')).toHaveTextContent('reading');
	});

	it('closes on Escape', async () => {
		render(Harness);

		await trigger().click();
		await userEvent.keyboard('{Escape}');

		await expect.element(trigger()).toHaveAttribute('aria-expanded', 'false');
	});

	it('does not choose a disabled item', async () => {
		render(Harness);

		await trigger().click();
		await page.getByRole('option', { name: 'Paused' }).click({ force: true });

		await expect.element(page.getByTestId('value')).toHaveTextContent('none');
	});

	it('cannot be opened when disabled', async () => {
		render(Harness, { disabled: true });

		await expect.element(trigger()).toBeDisabled();
	});

	it('groups items under a title and navigates across groups', async () => {
		render(Harness);
		const produce = page.getByRole('combobox', { name: 'Produce' });

		await produce.click();

		await expect.element(page.getByRole('group', { name: 'Vegetables' })).toBeVisible();
		await expect.element(page.getByRole('group', { name: 'Fruits' })).toBeVisible();

		await userEvent.keyboard('{ArrowDown}{Enter}');

		await expect.element(produce).toHaveTextContent('Apple');
	});
});

describe('Select.Root sizing', () => {
	beforeEach(async () => {
		await document.fonts.load('13px "Karla Variable"');
	});

	const heights = (elements: Element[]) =>
		elements.map((element) => Math.round(element.getBoundingClientRect().height * 100) / 100);

	it('gives every item the same height whatever its content, state or group', async () => {
		render(SizeHarness);
		await page.getByRole('combobox', { name: 'Mixed' }).click();
		await userEvent.keyboard('{ArrowDown}');

		const items = page.getByRole('option').elements();

		expect(items).toHaveLength(5);
		expect(new Set(heights(items)).size).toBe(1);
	});

	it('grows an item to show all of a two-line content', async () => {
		render(SizeHarness);
		await page.getByRole('combobox', { name: 'Tall' }).click();

		const [one, two] = page.getByRole('option').elements();

		expect(heights([two])[0]).toBeGreaterThan(heights([one])[0]);
		expect(two.scrollHeight).toBeLessThanOrEqual(two.clientHeight);
	});

	it('keeps the trigger as tall as a native select, selected content included', async () => {
		render(SizeHarness);
		render(SelectNative, { id: 'native', label: 'Native', options: [{ value: 'x', label: 'X' }] });

		const [trigger] = page.getByRole('combobox', { name: 'Mixed' }).elements();
		const native = page.getByRole('combobox', { name: 'Native' }).element();

		expect(heights([trigger])[0]).toBe(heights([native])[0]);
	});
});

describe('Select.Root typeahead', () => {
	it('opens and highlights the item starting with the typed letters', async () => {
		render(Harness);
		trigger().element().focus();

		await userEvent.keyboard('re');

		await expect.element(trigger()).toHaveAttribute('aria-expanded', 'true');
		await expect
			.element(trigger())
			.toHaveAttribute('aria-activedescendant', expect.stringMatching(/option-reading/));
	});

	it('picks the highlighted item with Enter', async () => {
		render(Harness);
		trigger().element().focus();

		await userEvent.keyboard('rea{Enter}');

		await expect.element(trigger()).toHaveTextContent('Reading');
	});

	it('skips disabled items', async () => {
		render(Harness);
		trigger().element().focus();

		await userEvent.keyboard('p');

		await expect.element(trigger()).not.toHaveAttribute('aria-activedescendant');
	});

	it('still toggles the list with Space when nothing was just typed', async () => {
		render(Harness);
		trigger().element().focus();

		await userEvent.keyboard(' ');

		await expect.element(trigger()).toHaveAttribute('aria-expanded', 'true');
	});
});
