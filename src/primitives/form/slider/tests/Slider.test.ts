import { page, userEvent } from 'vitest/browser';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';

import '#lib/styles/index.css';
import { hasFocusShadow, hidesDefaultRing, pinFocusTokens, tabTo } from '#lib/testing/focus';
import Slider from '#lib/primitives/form/slider/Slider.svelte';

const slider = (name = 'Volume') => page.getByRole('slider', { name });

describe('Slider', () => {
	it('starts in the middle of its range', async () => {
		render(Slider, { label: 'Volume' });
		await expect.element(slider()).toHaveValue('50');
	});

	it('follows the given range and value', async () => {
		render(Slider, { label: 'Volume', min: 10, max: 20, value: 12 });
		const input = slider();

		await expect.element(input).toHaveValue('12');
		await expect.element(input).toHaveAttribute('min', '10');
		await expect.element(input).toHaveAttribute('max', '20');
	});

	it.each([
		[250, '100', '1'],
		[-50, '0', '0'],
		[NaN, '50', '0.5']
	])('shows and fills a value of %s as %s', async (value, shown, ratio) => {
		render(Slider, { label: 'Volume', value, showValue: true });

		await expect.element(page.getByText(shown, { exact: true })).toBeVisible();
		await expect.element(slider()).toHaveValue(shown);
		const element = slider().element() as HTMLElement;
		expect(element.style.getPropertyValue('--bd-ratio')).toBe(ratio);
	});

	it('moves with the arrow keys by its step', async () => {
		render(Slider, { label: 'Volume', value: 40, step: 5 });
		const input = slider();

		input.element().focus();
		await userEvent.keyboard('{ArrowRight}');
		await expect.element(input).toHaveValue('45');
		await userEvent.keyboard('{ArrowLeft}{ArrowLeft}');
		await expect.element(input).toHaveValue('35');
	});

	it('jumps to the bounds with Home and End', async () => {
		render(Slider, { label: 'Volume', value: 40 });
		const input = slider();

		input.element().focus();
		await userEvent.keyboard('{End}');
		await expect.element(input).toHaveValue('100');
		await userEvent.keyboard('{Home}');
		await expect.element(input).toHaveValue('0');
	});

	it('calls oninput when the value changes', async () => {
		const oninput = vi.fn();
		render(Slider, { label: 'Volume', oninput });

		slider().element().focus();
		await userEvent.keyboard('{ArrowRight}');

		expect(oninput).toHaveBeenCalledOnce();
	});

	it('shows the current value only when asked to', async () => {
		const { rerender } = await render(Slider, { label: 'Volume', value: 30 });
		await expect.element(page.getByText('30')).not.toBeInTheDocument();

		await rerender({ showValue: true });
		await expect.element(page.getByText('30')).toBeVisible();
	});

	it('tells the track how far to fill', async () => {
		render(Slider, { label: 'Volume', min: 0, max: 200, value: 50 });
		expect(slider().element().style.getPropertyValue('--bd-ratio')).toBe('0.25');
	});

	it('keeps the style given by the consumer', async () => {
		render(Slider, { label: 'Volume', style: 'width: 10rem' });
		expect(slider().element().style.width).toBe('10rem');
	});

	it('ignores input when disabled', async () => {
		render(Slider, { label: 'Volume', value: 40, disabled: true });
		const input = slider();

		await expect.element(input).toBeDisabled();
		await input.click({ force: true });
		await expect.element(input).toHaveValue('40');
	});

	it('shows the focus shadow instead of the default ring on keyboard focus', async () => {
		const unpin = pinFocusTokens();
		try {
			render(Slider, { label: 'Volume' });
			const input = slider().element();

			await tabTo(input);

			expect(hidesDefaultRing(input)).toBe(true);
			expect(hasFocusShadow(input)).toBe(false);
		} finally {
			unpin();
		}
	});
});

describe('Slider range', () => {
	it('keeps the fill empty when min and max are equal', async () => {
		render(Slider, { label: 'Fixed', min: 5, max: 5, value: 5 });

		await expect.element(page.getByRole('slider', { name: 'Fixed' })).toHaveValue('5');
		expect(document.querySelector('[style*="--bd-ratio"]')?.getAttribute('style')).toContain(
			'--bd-ratio: 0'
		);
	});
});

describe('Slider layout', () => {
	it('keeps the track in place whether or not the value is shown', async () => {
		const screen = await render(Slider, { label: 'Volume', value: 40 });
		const before = page.getByRole('slider').element().getBoundingClientRect().top;

		await screen.rerender({ showValue: true });
		const after = page.getByRole('slider').element().getBoundingClientRect().top;

		expect(after).toBe(before);
	});
});
