import { page, userEvent } from 'vitest/browser';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';

import '#lib/styles/index.css';
import { hasFocusShadow, hidesDefaultRing, pinFocusTokens, tabTo } from '#lib/testing/focus';
import Switch from '#lib/primitives/form/switch/Switch.svelte';
import UnsetHarness from './harness/SwitchUnset.test.svelte';

describe('Switch', () => {
	it('is off by default and toggles on click', async () => {
		render(Switch, { label: 'Notifications' });
		const toggle = page.getByRole('switch', { name: 'Notifications' });

		await expect.element(toggle).not.toBeChecked();
		await toggle.click();
		await expect.element(toggle).toBeChecked();
		await toggle.click();
		await expect.element(toggle).not.toBeChecked();
	});

	it('accepts a bound value that is still undefined, on a switch and a checkbox', async () => {
		render(UnsetHarness);
		const toggle = page.getByRole('switch', { name: 'Notifications' });
		const box = page.getByRole('checkbox', { name: 'Terms' });

		await expect.element(toggle).not.toBeChecked();
		await expect.element(box).not.toBeChecked();

		await toggle.click();
		await box.click();

		await expect.element(toggle).toBeChecked();
		await expect.element(box).toBeChecked();
		await expect.element(page.getByTestId('state')).toHaveTextContent('true/true');
	});

	it('toggles when its label is clicked', async () => {
		render(Switch, { label: 'Notifications' });

		await page.getByText('Notifications').click();

		await expect.element(page.getByRole('switch', { name: 'Notifications' })).toBeChecked();
	});

	it('starts on when asked to', async () => {
		render(Switch, { label: 'Notifications', checked: true });
		await expect.element(page.getByRole('switch', { name: 'Notifications' })).toBeChecked();
	});

	it('toggles with the space key', async () => {
		render(Switch, { label: 'Notifications' });
		const toggle = page.getByRole('switch', { name: 'Notifications' });

		toggle.element().focus();
		await userEvent.keyboard(' ');

		await expect.element(toggle).toBeChecked();
	});

	it('calls onchange when toggled', async () => {
		const onchange = vi.fn();
		render(Switch, { label: 'Notifications', onchange });

		await page.getByRole('switch', { name: 'Notifications' }).click();

		expect(onchange).toHaveBeenCalledOnce();
	});

	it('labels the switch without an id', async () => {
		render(Switch, { label: 'Wi-Fi' });
		await expect.element(page.getByLabelText('Wi-Fi')).toBeInTheDocument();
	});

	it('marks a required switch and its label', async () => {
		render(Switch, { id: 'terms', label: 'Terms', required: true });

		await expect.element(page.getByRole('switch', { name: /Terms/ })).toBeRequired();
		expect(document.querySelector('label[for="terms"] .required')).not.toBeNull();
	});

	it('ignores clicks when disabled', async () => {
		render(Switch, { label: 'Locked', disabled: true });
		const toggle = page.getByRole('switch', { name: 'Locked' });

		await expect.element(toggle).toBeDisabled();
		await toggle.click({ force: true });
		await expect.element(toggle).not.toBeChecked();
	});

	it('shows the focus shadow instead of the default ring on keyboard focus', async () => {
		const unpin = pinFocusTokens();
		try {
			render(Switch, { label: 'Notifications' });
			const track = page.getByRole('switch', { name: 'Notifications' }).element();
			expect(hasFocusShadow(track)).toBe(false);

			await tabTo(track);

			await vi.waitFor(() => expect(hasFocusShadow(track)).toBe(true));
			expect(hidesDefaultRing(track)).toBe(true);
		} finally {
			unpin();
		}
	});

	it.each(['ltr', 'rtl'])('slides the thumb towards the inline end in %s', async (dir) => {
		document.documentElement.dir = dir;
		try {
			render(Switch, { label: 'Notifications' });
			const toggle = page.getByRole('switch', { name: 'Notifications' });
			const inset = () =>
				parseFloat(getComputedStyle(toggle.element(), '::after').insetInlineStart);
			const start = inset();

			await toggle.click();

			await expect.poll(inset).toBeGreaterThan(start);
		} finally {
			document.documentElement.removeAttribute('dir');
		}
	});
});
