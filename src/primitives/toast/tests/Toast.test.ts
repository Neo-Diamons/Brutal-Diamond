import { page } from 'vitest/browser';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { createRawSnippet } from 'svelte';

import Toast from '#lib/primitives/toast/Toast.svelte';

const children = createRawSnippet(() => ({ render: () => '<span>Saved</span>' }));

describe('Toast', () => {
	afterEach(() => {
		vi.useRealTimers();
	});

	it('renders its content as a status by default', async () => {
		render(Toast, { duration: 0, children });

		await expect.element(page.getByRole('status')).toMatchTextContent('Saved');
	});

	it('takes its corner radius from --radius', async () => {
		render(Toast, { duration: 0, children, style: '--radius: 7px' });

		expect(getComputedStyle(page.getByRole('status').element()).borderTopLeftRadius).toBe('7px');
	});

	it('is announced as an alert when it is an error', async () => {
		render(Toast, { duration: 0, variant: 'error', children });

		await expect.element(page.getByRole('alert')).toMatchTextContent('Saved');
	});

	it('calls ondismiss after its duration', async () => {
		const ondismiss = vi.fn();
		render(Toast, { duration: 50, ondismiss, children });

		await vi.waitFor(() => expect(ondismiss).toHaveBeenCalledOnce());
	});

	it('never dismisses itself when the duration is 0', async () => {
		vi.useFakeTimers();
		const ondismiss = vi.fn();
		await render(Toast, { duration: 0, ondismiss, children });
		await vi.advanceTimersByTimeAsync(100);

		expect(ondismiss).not.toHaveBeenCalled();
	});

	it.each([Infinity, 3e9])('stays open for a duration of %s', async (duration) => {
		vi.useFakeTimers();
		const ondismiss = vi.fn();
		await render(Toast, { duration, ondismiss, children });
		await vi.advanceTimersByTimeAsync(60_000);

		expect(ondismiss).not.toHaveBeenCalled();
	});

	it('uses the default duration for NaN', async () => {
		vi.useFakeTimers();
		const ondismiss = vi.fn();
		await render(Toast, { duration: NaN, ondismiss, children });

		await vi.advanceTimersByTimeAsync(3900);
		expect(ondismiss).not.toHaveBeenCalled();
		await vi.advanceTimersByTimeAsync(200);
		expect(ondismiss).toHaveBeenCalledOnce();
	});

	it('does not time out while hovered', async () => {
		vi.useFakeTimers();
		const ondismiss = vi.fn();
		await render(Toast, { duration: 150, ondismiss, children });
		page.getByRole('status').element().dispatchEvent(new MouseEvent('mouseenter'));
		await vi.advanceTimersByTimeAsync(400);

		expect(ondismiss).not.toHaveBeenCalled();
	});

	it('stays paused while focused after the pointer leaves', async () => {
		vi.useFakeTimers();
		const ondismiss = vi.fn();
		await render(Toast, { duration: 150, ondismiss, children });
		const toast = page.getByRole('status').element();
		toast.dispatchEvent(new MouseEvent('mouseenter'));
		toast.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
		toast.dispatchEvent(new MouseEvent('mouseleave'));
		await vi.advanceTimersByTimeAsync(400);

		expect(ondismiss).not.toHaveBeenCalled();
	});

	it('calls ondismiss from the dismiss button', async () => {
		const ondismiss = vi.fn();
		render(Toast, { duration: 0, ondismiss, children });

		await page.getByRole('button', { name: 'Dismiss' }).click();

		expect(ondismiss).toHaveBeenCalledOnce();
	});

	it('follows a duration that changes', async () => {
		const { rerender } = await render(Toast, { duration: 0, children });

		await rerender({ duration: 1000 });

		const toast = page.getByRole('status').element();
		await expect.poll(() => toast.style.getPropertyValue('--toast-duration')).toBe('1000ms');
	});

	it('merges a custom class', async () => {
		render(Toast, { duration: 0, class: 'extra', children });

		await expect.element(page.getByRole('status')).toHaveClass('extra');
	});
});
