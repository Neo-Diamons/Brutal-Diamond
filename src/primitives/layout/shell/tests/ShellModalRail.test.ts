import { page, userEvent } from 'vitest/browser';
import { describe, expect, it, vi } from 'vitest';
import { cleanup, render } from 'vitest-browser-svelte';

import '#lib/styles/index.css';
import Harness from '#lib/primitives/layout/tests/harness/Layout.test.svelte';
import Modal from './harness/ShellModal.test.svelte';

const link = () => page.getByRole('link', { name: 'First link' });

describe('the floating sidebar opened from a rail item', () => {
	it('moves in when a rail item with a section opens it', async () => {
		render(Harness, { width: '24rem', open: false });

		await page.getByRole('button', { name: 'Projects' }).click();

		await expect.element(page.getByRole('searchbox', { name: 'Search' })).toHaveFocus();
	});

	it('reaches a link in the sidebar', async () => {
		render(Modal);
		await page.getByRole('button', { name: 'Inbox' }).click();

		await expect.element(link()).toHaveFocus();
	});

	it('cancels the pending frame when the shell is gone', async () => {
		const cancel = vi.spyOn(window, 'cancelAnimationFrame');
		render(Modal, { focusable: false });
		await page.getByRole('button', { name: 'Inbox' }).click();
		cancel.mockClear();

		cleanup();

		expect(cancel).toHaveBeenCalled();
		cancel.mockRestore();
	});

	it('gives the focus back to a rail item when there is no toggle in the rail', async () => {
		render(Harness, { width: '24rem' });
		(page.getByRole('searchbox', { name: 'Search' }).element() as HTMLElement).focus();

		await userEvent.keyboard('{Escape}');

		await expect.element(page.getByRole('button', { name: 'Inbox' })).toHaveFocus();
	});
});
