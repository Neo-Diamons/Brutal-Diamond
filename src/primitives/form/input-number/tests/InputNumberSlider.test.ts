import { page, userEvent } from 'vitest/browser';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';

import '#lib/styles/index.css';
import InputNumber from '#lib/primitives/form/input-number/InputNumber.svelte';

const field = () => page.getByRole('spinbutton', { name: 'Volume' });
const slider = () => page.getByRole('slider', { name: 'Volume value' });
const toggle = () => page.getByRole('button', { name: 'Show slider' });

async function openSlider(): Promise<void> {
	await toggle().click();
	await expect.element(slider()).toBeVisible();
}

describe('InputNumber slider', () => {
	it('offers no slider by default', async () => {
		render(InputNumber, { label: 'Volume' });

		expect(toggle().elements()).toHaveLength(0);
		expect(page.getByRole('slider').elements()).toHaveLength(0);
	});

	it('replaces the buttons with one that opens the slider', async () => {
		render(InputNumber, { label: 'Volume', slider: true, stepper: true });

		expect(page.getByRole('button', { name: 'Increase' }).elements()).toHaveLength(0);
		expect(page.getByRole('slider').elements()).toHaveLength(0);
		await openSlider();
	});

	it('closes the slider with Escape', async () => {
		render(InputNumber, { label: 'Volume', slider: true });
		await openSlider();

		await userEvent.keyboard('{Escape}');

		await expect.element(slider()).not.toBeInTheDocument();
	});

	it('opens a panel as wide as the field, without repeating the number', async () => {
		render(InputNumber, { label: 'Volume', slider: true, value: 30 });
		await openSlider();

		const surface = field().element().closest('.surface') as HTMLElement;
		const panel = page.getByRole('dialog', { name: 'Volume slider' }).element();

		expect(panel.getBoundingClientRect().width).toBeCloseTo(
			surface.getBoundingClientRect().width,
			0
		);
		expect(panel.textContent?.trim()).toBe('');
	});

	it('shows the number in the slider', async () => {
		render(InputNumber, { label: 'Volume', slider: true, value: 30 });
		await openSlider();

		await expect.element(slider()).toHaveValue('30');
	});

	it('follows the range and the step', async () => {
		render(InputNumber, { label: 'Volume', slider: true, min: 10, max: 20, step: 2, value: 12 });
		await openSlider();

		await expect.element(slider()).toHaveAttribute('min', '10');
		await expect.element(slider()).toHaveAttribute('max', '20');
		await expect.element(slider()).toHaveAttribute('step', '2');
	});

	it('updates the field when the slider moves', async () => {
		render(InputNumber, { label: 'Volume', slider: true, value: 30, step: 5 });
		await openSlider();

		slider().element().focus();
		await userEvent.keyboard('{ArrowRight}');

		await expect.element(field()).toHaveValue('35');
	});

	it('updates the slider when the field is typed in', async () => {
		render(InputNumber, { label: 'Volume', slider: true, value: 30 });
		await openSlider();

		await field().fill('70');

		await expect.element(slider()).toHaveValue('70');
	});

	it('keeps the decimals of the step when the slider moves', async () => {
		render(InputNumber, { label: 'Volume', slider: true, min: 0, max: 1, step: 0.1, value: 0.2 });
		await openSlider();

		slider().element().focus();
		await userEvent.keyboard('{ArrowRight}');

		await expect.element(field()).toHaveValue('0.3');
	});

	it('cannot open the slider when disabled or read-only', async () => {
		const disabled = await render(InputNumber, { label: 'Volume', slider: true, disabled: true });
		await expect.element(toggle()).toBeDisabled();
		disabled.unmount();

		render(InputNumber, { label: 'Volume', slider: true, readonly: true });
		await expect.element(toggle()).toBeDisabled();
	});

	it('marks the slider invalid with the field', async () => {
		render(InputNumber, { label: 'Volume', slider: true, 'aria-invalid': 'true' });
		await openSlider();

		await expect.element(field()).toBeInvalid();
		await expect.element(slider()).toBeInvalid();
	});
});

describe('InputNumber slider without a label', () => {
	it('still names the panel and the slider', async () => {
		render(InputNumber, { slider: true, value: 30 });

		await page.getByRole('button', { name: 'Show slider' }).click();

		await expect.element(page.getByRole('dialog', { name: 'Slider' })).toBeVisible();
		await expect.element(page.getByRole('slider', { name: 'Value' })).toBeVisible();
	});
});
