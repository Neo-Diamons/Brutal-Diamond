import { page, userEvent } from 'vitest/browser';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { createRawSnippet } from 'svelte';

import { isDev } from '../utils/dev';
import Popover from './Popover.svelte';

vi.mock('../utils/dev', { spy: true });

const trigger = createRawSnippet<[{ popovertarget: string; 'aria-expanded': boolean }]>((args) => ({
	render: () =>
		`<button type="button" popovertarget="${args().popovertarget}" aria-expanded="${args()['aria-expanded']}">Filters</button>`
}));
const children = createRawSnippet(() => ({ render: () => '<p>Popover body</p>' }));

afterEach(() => {
	vi.restoreAllMocks();
});

describe('Popover', () => {
	it('is closed until the trigger is used', async () => {
		render(Popover, { trigger, children, label: 'Filters' });
		await expect.element(page.getByText('Popover body')).not.toBeInTheDocument();

		await page.getByRole('button', { name: 'Filters' }).click();

		await expect.element(page.getByRole('dialog', { name: 'Filters' })).toBeVisible();
		await expect.element(page.getByText('Popover body')).toBeVisible();
	});

	it('closes on Escape', async () => {
		render(Popover, { trigger, children, label: 'Filters' });
		await page.getByRole('button', { name: 'Filters' }).click();
		await userEvent.keyboard('{Escape}');

		await expect.element(page.getByRole('dialog')).not.toBeInTheDocument();
	});

	it('closes on a click outside', async () => {
		render(Popover, { trigger, children, label: 'Filters' });
		const outside = document.body.appendChild(document.createElement('button'));
		outside.textContent = 'Outside';
		outside.style.marginTop = '20rem';
		await page.getByRole('button', { name: 'Filters' }).click();
		await page.getByRole('button', { name: 'Outside' }).click();

		await expect.element(page.getByRole('dialog')).not.toBeInTheDocument();
		outside.remove();
	});

	it('opens without a click when open is set', async () => {
		render(Popover, { open: true, trigger, children, label: 'Filters' });

		await expect.element(page.getByRole('dialog', { name: 'Filters' })).toBeVisible();
	});

	it('calls onclose when closed', async () => {
		const onclose = vi.fn();
		render(Popover, { trigger, children, label: 'Filters', onclose });
		await page.getByRole('button', { name: 'Filters' }).click();
		await userEvent.keyboard('{Escape}');

		await expect.poll(() => onclose.mock.calls.length).toBe(1);
	});

	it('is named by the element labelledby points to', async () => {
		render(Popover, {
			trigger,
			labelledby: 'pop-title',
			label: 'ignored',
			children: createRawSnippet(() => ({ render: () => '<h3 id="pop-title">Sorting</h3>' }))
		});
		await page.getByRole('button', { name: 'Filters' }).click();

		await expect.element(page.getByRole('dialog', { name: 'Sorting' })).toBeVisible();
	});

	it('warns in development when it has no accessible name', () => {
		const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});

		render(Popover, { trigger, children });

		expect(warn).toHaveBeenCalledWith(expect.stringContaining('label'));
	});

	it('stays silent outside development', () => {
		vi.mocked(isDev).mockReturnValue(false);
		const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});

		render(Popover, { trigger, children });

		expect(warn).not.toHaveBeenCalled();
	});
});
