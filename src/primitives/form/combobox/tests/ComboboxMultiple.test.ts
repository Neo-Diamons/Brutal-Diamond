import '@fontsource-variable/karla';
import '#lib/styles/index.css';
import { page, userEvent } from 'vitest/browser';
import { describe, expect, it, onTestFinished } from 'vitest';
import { render } from 'vitest-browser-svelte';

import { setMessages } from '#lib/utils/i18n/messages.svelte';

import Harness from './harness/ComboboxMultiple.test.svelte';

const chips = () => page.getByRole('list', { name: 'Selected' });
const input = () => page.getByRole('combobox', { name: 'Countries' });

describe('Combobox.Root multiple', () => {
	it('chooses several items and keeps the list open', async () => {
		render(Harness);
		await input().click();

		await page.getByRole('option', { name: 'France' }).click();
		await page.getByRole('option', { name: 'Italy' }).click();

		await expect.element(page.getByTestId('value')).toHaveTextContent('fr,it');
		await expect.element(input()).toHaveAttribute('aria-expanded', 'true');
	});

	it('shows each chosen item as a chip', async () => {
		render(Harness, { value: ['fr', 'be'] });

		await expect.element(chips().getByText('France')).toBeVisible();
		await expect.element(chips().getByText('Belgium')).toBeVisible();
	});

	it('takes a custom name for the list of chips', async () => {
		render(Harness, { value: ['fr'], messages: { selected: 'Choisis' } });

		await expect.element(page.getByRole('list', { name: 'Choisis' })).toBeInTheDocument();
	});

	it('lets one input win over the app-wide name of the chips', async () => {
		setMessages({ select: { selected: 'Global' } });
		onTestFinished(() => setMessages({}));

		render(Harness, { value: ['fr'] });
		await expect.element(page.getByRole('list', { name: 'Global' })).toBeInTheDocument();

		render(Harness, { value: ['be'], messages: { selected: 'Choisis' } });
		await expect.element(page.getByRole('list', { name: 'Choisis' })).toBeInTheDocument();
	});

	it('opens the list when a chip is clicked', async () => {
		render(Harness, { value: ['fr', 'be'] });

		await chips().getByText('France').click();

		await expect.element(input()).toHaveAttribute('aria-expanded', 'true');
		await expect.element(page.getByTestId('value')).toHaveTextContent('fr,be');
	});

	it('removes the last item on Backspace in an empty input', async () => {
		render(Harness, { value: ['fr', 'be'] });
		(input().element() as HTMLElement).focus();

		await userEvent.keyboard('{Backspace}');

		await expect.element(page.getByTestId('value')).toHaveTextContent('fr');
	});

	it('clears the search after an item is chosen', async () => {
		render(Harness);
		await input().fill('ita');

		await userEvent.keyboard('{ArrowDown}{Enter}');

		await expect.element(page.getByTestId('value')).toHaveTextContent('it');
		await expect.element(input()).toHaveValue('');
	});
});

describe('Combobox.Input field click', () => {
	it('opens the list and focuses the input when the count badge is clicked', async () => {
		render(Harness, { value: ['fr', 'be', 'it'], compact: true });

		await page.getByText('+2').click();

		await expect.element(input()).toHaveFocus();
		await expect.element(input()).toHaveAttribute('aria-expanded', 'true');
	});
});

describe('Combobox.Input field click when open', () => {
	it('keeps the list open and the focus on the input when a badge is clicked', async () => {
		render(Harness, { value: ['fr', 'be', 'it'], compact: true });
		await input().click();

		await page.getByText('+2').click();

		await expect.element(input()).toHaveAttribute('aria-expanded', 'true');
		await expect.element(input()).toHaveFocus();
	});
});

describe('Combobox.Root multiple edge cases', () => {
	it('starts empty when no value is given', async () => {
		render(Harness, { value: undefined });

		await expect.element(page.getByTestId('value')).toHaveTextContent('none');
		await expect.element(chips()).not.toBeInTheDocument();
	});

	it('shows a repeated value once', async () => {
		render(Harness, { value: ['fr', 'fr'] });

		await expect.element(chips().getByText('France')).toBeVisible();
		expect(document.querySelectorAll('[role="listitem"]')).toHaveLength(1);
	});

	it('ignores a click on the field when disabled', async () => {
		render(Harness, { value: ['fr', 'be', 'it'], compact: true, disabled: true });

		await page.getByText('+2').click({ force: true });

		await expect.element(input()).toHaveAttribute('aria-expanded', 'false');
	});

	it('does nothing on Backspace when nothing is chosen', async () => {
		render(Harness);
		(input().element() as HTMLElement).focus();

		await userEvent.keyboard('{Backspace}');

		await expect.element(page.getByTestId('value')).toHaveTextContent('none');
	});

	it('keeps the typed text when Backspace edits a non-empty input', async () => {
		render(Harness, { value: ['fr'] });
		await input().fill('ita');

		await userEvent.keyboard('{Backspace}');

		await expect.element(input()).toHaveValue('it');
		await expect.element(page.getByTestId('value')).toHaveTextContent('fr');
	});
});

describe('Combobox.Input compact', () => {
	it('shows the first chip and counts the others', async () => {
		render(Harness, { value: ['fr', 'be', 'it'], compact: true });

		await expect.element(chips().getByText('France')).toBeVisible();
		await expect.element(chips().getByText('Belgium')).not.toBeInTheDocument();
		await expect.element(page.getByText('+2')).toBeVisible();
	});

	it('shows no count when every chip is shown', async () => {
		render(Harness, { value: ['fr'], compact: true });

		await expect.element(chips().getByText('France')).toBeVisible();
		await expect.element(page.getByText('+0')).not.toBeInTheDocument();
	});

	it('keeps the chip, the count and the input on one row', async () => {
		render(Harness, { value: ['fr', 'be', 'it'], compact: true });

		const chip = chips().getByText('France').element().getBoundingClientRect();
		const field = input().element().getBoundingClientRect();

		expect(field.top).toBeLessThan(chip.bottom);
	});

	it('leaves room for the input and a gap after the chip in a narrow field', async () => {
		render(Harness, { value: ['fr', 'be', 'it'], compact: true });
		const box = document.querySelector('.field') as HTMLElement;
		box.parentElement!.style.width = '20rem';

		const chip = chips().getByText('France').element().getBoundingClientRect();
		const count = page.getByText('+2').element().getBoundingClientRect();
		const field = input().element().getBoundingClientRect();

		expect(count.left - chip.right).toBeGreaterThanOrEqual(8);
		expect(field.width).toBeGreaterThanOrEqual(80);
	});
});
