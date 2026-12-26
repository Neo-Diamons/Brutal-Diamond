import { page } from 'vitest/browser';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';

import '#lib/styles/index.css';
import Input from '#lib/primitives/form/input/Input.svelte';
import Textarea from '#lib/primitives/form/textarea/Textarea.svelte';

describe('Textarea', () => {
	it('reflects typed text in its value', async () => {
		render(Textarea, { placeholder: 'urls' });
		const area = page.getByPlaceholder('urls');

		await area.fill('a\nb');

		await expect.element(area).toHaveValue('a\nb');
	});

	it('associates the label with the textarea through id', async () => {
		render(Textarea, { id: 'bulk', label: 'URLs' });
		await expect.element(page.getByLabelText(/URLs/)).toBeInTheDocument();
	});

	it('labels the textarea without an id', async () => {
		render(Textarea, { label: 'Notes' });
		await expect.element(page.getByLabelText('Notes')).toBeInTheDocument();
	});

	it('marks a required textarea and its label', async () => {
		render(Textarea, { id: 'urls', label: 'URLs', required: true });

		await expect.element(page.getByLabelText(/URLs/)).toBeRequired();
		expect(document.querySelector('label[for="urls"] .required')).not.toBeNull();
	});

	it('is never shorter than an input', async () => {
		render(Input, { label: 'Text' });
		render(Textarea, { label: 'Notes', rows: 1 });

		const height = (el: Element) => el.getBoundingClientRect().height;
		const input = page.getByLabelText('Text').element();
		const area = page.getByLabelText('Notes').element();

		expect(height(area)).toBeGreaterThanOrEqual(height(input));
	});

	it('stops growing at its maximum height', async () => {
		const height = async (rows: number) => {
			render(Textarea, { label: `Rows ${rows}`, rows });
			return page.getByLabelText(`Rows ${rows}`).element().getBoundingClientRect().height;
		};

		const five = await height(5);
		const perRow = ((await height(10)) - five) / 5;

		expect(await height(100)).toBeLessThan(five + 95 * perRow);
	});

	it('shows a distinct border and focus shadow while invalid', async () => {
		const screen = await render(Textarea, { label: 'Name' });
		const control = page.getByLabelText('Name').element() as HTMLElement;
		control.focus();
		const valid = getComputedStyle(control);
		const validBorder = valid.borderColor;
		const validShadow = valid.boxShadow;

		await screen.rerender({ label: 'Name', 'aria-invalid': 'true' });

		await expect.poll(() => getComputedStyle(control).borderColor).not.toBe(validBorder);
		await expect.poll(() => getComputedStyle(control).boxShadow).not.toBe(validShadow);
	});
});
