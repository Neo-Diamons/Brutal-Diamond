import { page, userEvent } from 'vitest/browser';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { mount } from 'svelte';

import '#lib/styles/index.css';
import { hasFocusShadow, hidesDefaultRing, pinFocusTokens, tabTo } from '#lib/testing/focus';
import RadioItem from '#lib/primitives/form/radio/RadioItem.svelte';
import RadioBareHarness from './harness/RadioBare.test.svelte';
import RadioHarness from './harness/Radio.test.svelte';

describe('Radio', () => {
	it('names the missing root when an item is mounted alone', () => {
		expect(() => mount(RadioItem, { target: document.body, props: { value: 'a' } })).toThrow(
			'Radio.Item must be used inside Radio.Root'
		);
	});

	it('shapes the mark with --radio-radius and --radio-dot', async () => {
		document.body.style.setProperty('--radio-radius', '50%');
		document.body.style.setProperty('--radio-dot', 'circle(30%)');
		try {
			render(RadioHarness, { value: 'pro' });

			const mark = page.getByRole('radio', { name: 'Pro' }).element();
			expect(getComputedStyle(mark).borderTopLeftRadius).toBe('50%');
			expect(getComputedStyle(mark, '::after').clipPath).toBe('circle(30%)');
		} finally {
			document.body.style.removeProperty('--radio-radius');
			document.body.style.removeProperty('--radio-dot');
		}
	});

	it('names the group with its label', async () => {
		render(RadioHarness);
		await expect.element(page.getByRole('group', { name: /Plan/ })).toBeInTheDocument();
	});

	it('starts on the bound value', async () => {
		render(RadioHarness, { value: 'pro' });

		await expect.element(page.getByRole('radio', { name: 'Pro' })).toBeChecked();
		await expect.element(page.getByRole('radio', { name: 'Free' })).not.toBeChecked();
	});

	it('keeps a single selection and updates the bound value', async () => {
		render(RadioHarness);

		await page.getByRole('radio', { name: 'Pro' }).click();

		await expect.element(page.getByRole('radio', { name: 'Pro' })).toBeChecked();
		await expect.element(page.getByRole('radio', { name: 'Free' })).not.toBeChecked();
		await expect.element(page.getByText('plan: pro')).toBeInTheDocument();
	});

	it('selects when a label is clicked', async () => {
		render(RadioHarness);

		await page.getByText('Pro', { exact: true }).click();

		await expect.element(page.getByRole('radio', { name: 'Pro' })).toBeChecked();
	});

	it('calls onchange with the new value only when it changes', async () => {
		const onchange = vi.fn();
		render(RadioHarness, { onchange });

		await page.getByRole('radio', { name: 'Free' }).click();
		expect(onchange).not.toHaveBeenCalled();

		await page.getByRole('radio', { name: 'Pro' }).click();
		expect(onchange).toHaveBeenCalledExactlyOnceWith('pro');
	});

	it('moves the selection with the arrow keys', async () => {
		render(RadioHarness);
		await page.getByRole('radio', { name: 'Free' }).click();

		await userEvent.keyboard('{ArrowDown}');

		await expect.element(page.getByRole('radio', { name: 'Pro' })).toBeChecked();
	});

	it('shares one name across the items', async () => {
		render(RadioHarness, { name: 'plan' });

		const names = page
			.getByRole('radio')
			.elements()
			.map((el) => (el as HTMLInputElement).name);

		expect(new Set(names)).toEqual(new Set(['plan']));
	});

	it('marks the group and each radio as required', async () => {
		render(RadioHarness, { required: true });

		await expect.element(page.getByRole('radio', { name: 'Free' })).toBeRequired();
		expect(document.querySelector('legend .required')).not.toBeNull();
	});

	it('does not select a disabled item', async () => {
		render(RadioHarness);
		const team = page.getByRole('radio', { name: 'Team' });

		await expect.element(team).toBeDisabled();
		await team.click({ force: true });

		await expect.element(team).not.toBeChecked();
	});

	it('disables every item with the group', async () => {
		render(RadioHarness, { disabled: true });

		await expect.element(page.getByRole('radio', { name: 'Free' })).toBeDisabled();
		await expect.element(page.getByRole('radio', { name: 'Pro' })).toBeDisabled();
	});

	it('ignores a change reported by a disabled item', async () => {
		const onchange = vi.fn();
		render(RadioHarness, { onchange });
		const team = page.getByRole('radio', { name: 'Team' }).element() as HTMLInputElement;

		team.dispatchEvent(new Event('change', { bubbles: true }));

		expect(onchange).not.toHaveBeenCalled();
		await expect.element(page.getByText('plan: free')).toBeVisible();
	});

	it('ignores a change reported by the item that is already selected', async () => {
		const onchange = vi.fn();
		render(RadioHarness, { onchange });
		const free = page.getByRole('radio', { name: 'Free' }).element();

		free.dispatchEvent(new Event('change', { bubbles: true }));

		expect(onchange).not.toHaveBeenCalled();
		await expect.element(page.getByText('plan: free')).toBeVisible();
	});

	it('works for items that only have an aria-label', async () => {
		render(RadioBareHarness);

		await page.getByRole('radio', { name: 'Large' }).click();

		await expect.element(page.getByRole('radio', { name: 'Large' })).toBeChecked();
		await expect.element(page.getByText('size: l')).toBeVisible();
		expect(document.querySelectorAll('label[for]')).toHaveLength(0);
	});

	it('shows the focus shadow instead of the default ring on keyboard focus', async () => {
		const unpin = pinFocusTokens();
		try {
			render(RadioHarness, { value: 'pro' });
			const mark = page.getByRole('radio', { name: 'Pro' }).element();
			expect(hasFocusShadow(mark)).toBe(false);

			await tabTo(mark);

			await vi.waitFor(() => expect(hasFocusShadow(mark)).toBe(true));
			expect(hidesDefaultRing(mark)).toBe(true);
		} finally {
			unpin();
		}
	});
});
