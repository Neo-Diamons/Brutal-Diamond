import { page } from 'vitest/browser';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';

import '#lib/styles/index.css';
import BareForm from '#lib/primitives/form/form/Form.svelte';
import Form from './harness/Form.test.svelte';
import BoundForm from './harness/FormBind.test.svelte';

describe('Form', () => {
	it('renders an empty form without children', async () => {
		render(BareForm, { 'aria-label': 'Empty' });

		await expect.element(page.getByRole('form', { name: 'Empty' })).toBeEmptyDOMElement();
	});

	it('exposes a named form landmark', async () => {
		render(Form, { 'aria-label': 'Newsletter' });
		await expect.element(page.getByRole('form', { name: 'Newsletter' })).toBeInTheDocument();
	});

	it('submits through its button', async () => {
		const onsubmit = vi.fn((event: SubmitEvent) => event.preventDefault());
		render(Form, { onsubmit });
		await page.getByRole('button', { name: 'Send' }).click();
		expect(onsubmit).toHaveBeenCalledOnce();
	});

	it('is not submitted until it is submitted', async () => {
		render(Form, { onsubmit: (event: SubmitEvent) => event.preventDefault() });
		await expect.element(page.getByText('Pristine')).toBeVisible();
		await page.getByRole('button', { name: 'Send' }).click();
		await expect.element(page.getByText('Submitted')).toBeVisible();
	});

	it('is not submitted again once reset', async () => {
		render(Form, { onsubmit: (event: SubmitEvent) => event.preventDefault() });
		await page.getByRole('button', { name: 'Send' }).click();
		await page.getByRole('button', { name: 'Clear' }).click();
		await expect.element(page.getByText('Pristine')).toBeVisible();
	});

	it('keeps the parent in sync through bind:submitted', async () => {
		render(BoundForm);
		await page.getByRole('button', { name: 'Send' }).click();
		await expect.element(page.getByText('Parent sees submitted')).toBeVisible();
		await page.getByRole('button', { name: 'Forget' }).click();
		await expect.element(page.getByText('Parent sees pristine')).toBeVisible();
	});

	it('still calls the onreset handler', async () => {
		const onreset = vi.fn();
		render(Form, { onreset });
		await page.getByRole('button', { name: 'Clear' }).click();
		expect(onreset).toHaveBeenCalledOnce();
	});
});
