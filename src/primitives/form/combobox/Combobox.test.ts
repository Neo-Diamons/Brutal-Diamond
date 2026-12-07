import '../../../styles/theming/font';
import '../../../styles/index.css';
import { page, userEvent } from 'vitest/browser';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';

import Harness from './ComboboxHarness.test.svelte';

const input = () => page.getByRole('combobox', { name: 'Produce' });

describe('Combobox', () => {
	it('starts closed and empty, with its placeholder', async () => {
		render(Harness);

		await expect.element(input()).toHaveValue('');
		await expect.element(input()).toHaveAttribute('placeholder', 'Type a produce');
		await expect.element(input()).toHaveAttribute('aria-expanded', 'false');
	});

	it('opens on click with every item offered', async () => {
		render(Harness);

		await input().click();

		await expect.element(input()).toHaveAttribute('aria-expanded', 'true');
		await expect.element(page.getByRole('option', { name: 'Carrot' })).toBeVisible();
		await expect.element(page.getByRole('option', { name: 'Apple' })).toBeVisible();
	});

	it('opens and filters as the user types', async () => {
		render(Harness);

		await input().click();
		await userEvent.keyboard('ap');

		await expect.element(input()).toHaveValue('ap');
		await expect.element(page.getByRole('option', { name: 'Apple' })).toBeVisible();
		await expect.element(page.getByRole('option', { name: 'Carrot' })).not.toBeInTheDocument();
	});

	it('opens when typing in a closed list', async () => {
		render(Harness);
		await userEvent.click(input());
		await userEvent.keyboard('{Escape}');

		await userEvent.keyboard('c');

		await expect.element(input()).toHaveAttribute('aria-expanded', 'true');
	});

	it('picks the first match with Enter and shows its label', async () => {
		const onchange = vi.fn();
		render(Harness, { onchange });
		await input().click();

		await userEvent.keyboard('apr{Enter}');

		await expect.element(input()).toHaveValue('Apricot');
		await expect.element(page.getByTestId('value')).toHaveTextContent('apricot');
		await expect.element(input()).toHaveAttribute('aria-expanded', 'false');
		expect(onchange).toHaveBeenCalledExactlyOnceWith('apricot');
	});

	it('picks an item with the mouse and keeps focus in the input', async () => {
		render(Harness);
		await input().click();

		await page.getByRole('option', { name: 'Carrot' }).click();

		await expect.element(input()).toHaveValue('Carrot');
		await expect.element(input()).toHaveFocus();
	});

	it('moves through the matches with the arrow keys', async () => {
		render(Harness);
		await input().click();

		await userEvent.keyboard('ap{ArrowDown}');

		await expect
			.element(input())
			.toHaveAttribute('aria-activedescendant', expect.stringMatching(/option-apricot/));
	});

	it('does not choose anything on Enter while closed', async () => {
		render(Harness);
		await input().click();
		await userEvent.keyboard('{Escape}{Enter}');

		await expect.element(page.getByTestId('value')).toHaveTextContent('none');
	});

	it('shows the empty message when nothing matches', async () => {
		render(Harness);
		await input().click();

		await userEvent.keyboard('zzz');

		await expect.element(page.getByRole('status')).toBeVisible();
		await expect.element(page.getByRole('status')).toHaveTextContent('Nothing found');
	});

	it('hides a group whose items all miss', async () => {
		render(Harness);
		await input().click();

		await userEvent.keyboard('apple');

		await expect.element(page.getByRole('group', { name: 'Vegetables' })).not.toBeInTheDocument();
	});

	it('restores the chosen label when closed with Escape mid-typing', async () => {
		render(Harness, { value: 'carrot' });
		await expect.element(input()).toHaveValue('Carrot');
		await input().click();

		await userEvent.keyboard('{Control>}a{/Control}zz{Escape}');

		await expect.element(input()).toHaveValue('Carrot');
		await expect.element(page.getByTestId('value')).toHaveTextContent('carrot');
	});

	it('restores the chosen label when focus leaves', async () => {
		render(Harness, { value: 'carrot' });
		await input().click();
		await userEvent.keyboard('{Control>}a{/Control}zz');

		await userEvent.tab();

		await expect.element(input()).toHaveValue('Carrot');
		await expect.element(input()).toHaveAttribute('aria-expanded', 'false');
	});

	it('cannot be used when disabled', async () => {
		render(Harness, { disabled: true });

		await expect.element(input()).toBeDisabled();
	});

	it('submits the chosen value with its form', async () => {
		render(Harness, { value: 'apple' });
		const field = document.querySelector<HTMLInputElement>('input[name="produce"]');

		expect(field?.value).toBe('apple');
	});

	it('leaves its groups unhidden before anything is typed', async () => {
		render(Harness);
		await input().click();

		const groups = document.querySelectorAll('[role="group"]');

		expect(groups).toHaveLength(2);
		for (const group of groups) expect(group.hasAttribute('hidden')).toBe(false);
	});

	it('shows every group again once the typed text is cleared', async () => {
		render(Harness);
		await input().click();
		await userEvent.keyboard('apple');
		await expect.element(page.getByRole('group', { name: 'Vegetables' })).not.toBeInTheDocument();

		await userEvent.keyboard('{Backspace>5/}');

		await expect.element(page.getByRole('group', { name: 'Vegetables' })).toBeVisible();
	});

	it('offers every item again when reopened after filtering', async () => {
		render(Harness);
		await input().click();
		await userEvent.keyboard('zzz{Escape}');
		await expect.element(input()).toHaveAttribute('aria-expanded', 'false');

		await input().click();

		await expect.element(page.getByRole('option', { name: 'Carrot' })).toBeVisible();
		await expect.element(page.getByRole('status')).toHaveTextContent('');
	});

	it('keeps the status region while empty and fills it when nothing matches', async () => {
		render(Harness);
		await input().click();

		await expect.element(page.getByRole('status')).toHaveTextContent('');
		await userEvent.keyboard('zzz');
		await expect.element(page.getByRole('status')).toHaveTextContent('Nothing found');
		await userEvent.keyboard('{Backspace>3/}');
		await expect.element(page.getByRole('status')).toHaveTextContent('');
	});

	it('replaces the chosen label when typing after a click', async () => {
		render(Harness, { value: 'apple' });
		await expect.element(input()).toHaveValue('Apple');

		await input().click();
		await userEvent.keyboard('c');

		await expect.element(input()).toHaveValue('c');
	});

	it('replaces the chosen label when typing after focusing', async () => {
		render(Harness, { value: 'apple' });
		input().element().focus();

		await userEvent.keyboard('ca');

		await expect.element(input()).toHaveValue('ca');
	});
});
