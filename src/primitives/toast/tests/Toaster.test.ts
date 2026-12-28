import { page, userEvent } from 'vitest/browser';
import { afterEach, describe, expect, it, onTestFinished, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';

import Toaster from '#lib/primitives/toast/Toaster.svelte';
import { toaster } from '#lib/primitives/toast/toaster.svelte';

afterEach(async () => {
	await userEvent.unhover(document.body);
	toaster.clear();
	vi.restoreAllMocks();
});

describe('Toaster', () => {
	it('shows several toasts at the same time', async () => {
		render(Toaster);

		toaster.push('First', { duration: 0 });
		toaster.push('Second', { duration: 0, variant: 'error' });

		await expect.element(page.getByText('First')).toBeVisible();
		await expect.element(page.getByText('Second')).toBeVisible();
		await expect.element(page.getByRole('alert')).toMatchTextContent('Second');
	});

	it.each(['before', 'while'])(
		'enters the top layer after a modal dialog opened %s it shows a toast',
		async (moment) => {
			render(Toaster);
			const region = page.getByRole('region', { name: 'Notifications', includeHidden: true });
			const states: string[] = [];
			region.element().addEventListener('beforetoggle', (event) => {
				states.push((event as ToggleEvent).newState);
			});
			if (moment === 'while') toaster.push('Before', { duration: 0 });
			await expect.poll(() => states.length).toBe(moment === 'while' ? 1 : 0);
			const dialog = document.createElement('dialog');
			onTestFinished(() => dialog.remove());
			document.body.append(dialog);
			dialog.showModal();
			states.length = 0;

			toaster.push('Above', { duration: 0 });

			await expect.element(page.getByText('Above')).toBeVisible();
			expect(states).toEqual(moment === 'while' ? ['closed', 'open'] : ['open']);
		}
	);

	it('gives a toast four seconds and the info variant by default', () => {
		toaster.push('Plain');

		expect(toaster.items.at(-1)).toMatchObject({ variant: 'info', duration: 4000 });
	});

	it('ignores the dismissal of a toast that is already gone', () => {
		const id = toaster.push('Once', { duration: 0 });
		toaster.push('Stays', { duration: 0 });

		toaster.dismiss(id);
		toaster.dismiss(id);

		expect(toaster.items.map((item) => item.message)).toEqual(['Stays']);
	});

	it('removes a toast when it is dismissed', async () => {
		render(Toaster);
		toaster.push('First', { duration: 0 });
		toaster.push('Second', { duration: 0 });

		await page.getByRole('button', { name: 'Dismiss' }).first().click();

		await expect.element(page.getByText('First')).not.toBeInTheDocument();
		await expect.element(page.getByText('Second')).toBeVisible();
	});

	it('removes a toast once its duration is over', async () => {
		render(Toaster);

		toaster.push('Short', { duration: 50 });

		await expect.element(page.getByText('Short')).not.toBeInTheDocument();
	});

	it('closes its popover shortly after the last toast is gone', async () => {
		render(Toaster);
		toaster.push('Brief', { duration: 0 });
		const region = page.getByRole('region', { name: 'Notifications' });
		await expect.element(region).toBeVisible();

		toaster.clear();

		await vi.waitFor(() => expect(document.querySelector('.toaster:popover-open')).toBeNull());
	});

	it('stays closed when there is no toast to show', async () => {
		render(Toaster);

		await new Promise((resolve) => setTimeout(resolve, 250));

		expect(document.querySelector('.toaster:popover-open')).toBeNull();
	});

	it('keeps only the five most recent toasts', async () => {
		render(Toaster);

		for (let i = 1; i <= 7; i++) toaster.push(`Toast ${i}`, { duration: 0 });

		await expect.element(page.getByText('Toast 7')).toBeVisible();
		await expect.element(page.getByText('Toast 2', { exact: true })).not.toBeInTheDocument();
		await expect.element(page.getByText('Toast 3')).toBeVisible();
	});

	it('skips its animations when the user prefers reduced motion', async () => {
		vi.spyOn(window, 'matchMedia').mockImplementation(
			(query) => ({ matches: true, media: query }) as MediaQueryList
		);
		render(Toaster);

		toaster.push('Calm', { duration: 0 });
		await expect.element(page.getByText('Calm')).toBeVisible();
		await page.getByRole('button', { name: 'Dismiss' }).click();

		await expect.element(page.getByText('Calm')).not.toBeInTheDocument();
	});

	it('still shows and removes toasts when animations are allowed', async () => {
		vi.spyOn(window, 'matchMedia').mockImplementation(
			(query) => ({ matches: false, media: query }) as MediaQueryList
		);
		render(Toaster);

		toaster.push('Lively', { duration: 0 });
		await expect.element(page.getByText('Lively')).toBeVisible();
		await page.getByRole('button', { name: 'Dismiss' }).click();

		await expect.element(page.getByText('Lively')).not.toBeInTheDocument();
	});
});
