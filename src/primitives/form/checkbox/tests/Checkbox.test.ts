import { page } from 'vitest/browser';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';

import '#lib/styles/index.css';
import { hasFocusShadow, hidesDefaultRing, pinFocusTokens, tabTo } from '#lib/testing/focus';
import Checkbox from '#lib/primitives/form/checkbox/Checkbox.svelte';

describe('Checkbox', () => {
	it('is unchecked by default and toggles on click', async () => {
		render(Checkbox, { label: 'Accept' });
		const box = page.getByRole('checkbox', { name: 'Accept' });

		await expect.element(box).not.toBeChecked();
		await box.click();
		await expect.element(box).toBeChecked();
		await box.click();
		await expect.element(box).not.toBeChecked();
	});

	it('toggles when its label is clicked', async () => {
		render(Checkbox, { label: 'Accept' });

		await page.getByText('Accept').click();

		await expect.element(page.getByRole('checkbox', { name: 'Accept' })).toBeChecked();
	});

	it('starts checked when asked to', async () => {
		render(Checkbox, { label: 'Accept', checked: true });
		await expect.element(page.getByRole('checkbox', { name: 'Accept' })).toBeChecked();
	});

	it('labels the checkbox without an id', async () => {
		render(Checkbox, { label: 'Notes' });
		await expect.element(page.getByLabelText('Notes')).toBeInTheDocument();
	});

	it('marks a required checkbox and its label', async () => {
		render(Checkbox, { id: 'terms', label: 'Terms', required: true });

		await expect.element(page.getByRole('checkbox', { name: /Terms/ })).toBeRequired();
		expect(document.querySelector('label[for="terms"] .required')).not.toBeNull();
	});

	it('exposes the mixed state and leaves it on interaction', async () => {
		render(Checkbox, { label: 'All', indeterminate: true });
		const box = page.getByRole('checkbox', { name: 'All' });

		await expect.element(box).toBePartiallyChecked();
		await box.click();
		await expect.element(box).not.toBePartiallyChecked();
		await expect.element(box).toBeChecked();
	});

	it('leaves the mixed state even when onchange is given', async () => {
		const onchange = vi.fn();
		render(Checkbox, { label: 'All', indeterminate: true, onchange });
		const box = page.getByRole('checkbox', { name: 'All' });

		await box.click();

		expect(onchange).toHaveBeenCalledOnce();
		await expect.element(box).not.toBePartiallyChecked();
	});

	it('ignores clicks when disabled', async () => {
		render(Checkbox, { label: 'Locked', disabled: true });
		const box = page.getByRole('checkbox', { name: 'Locked' });

		await expect.element(box).toBeDisabled();
		await box.click({ force: true });
		await expect.element(box).not.toBeChecked();
	});

	it('shows the focus shadow instead of the default ring on keyboard focus', async () => {
		const unpin = pinFocusTokens();
		try {
			render(Checkbox, { label: 'Accept' });
			const box = page.getByRole('checkbox', { name: 'Accept' }).element();
			expect(hasFocusShadow(box)).toBe(false);

			await tabTo(box);

			await vi.waitFor(() => expect(hasFocusShadow(box)).toBe(true));
			expect(hidesDefaultRing(box)).toBe(true);
		} finally {
			unpin();
		}
	});
});
