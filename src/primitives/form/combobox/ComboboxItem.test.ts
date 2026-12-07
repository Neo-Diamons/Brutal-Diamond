import '../../../styles/theming/font';
import '../../../styles/index.css';
import { page } from 'vitest/browser';
import { afterEach, describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';

import Harness from './ComboboxItemHarness.test.svelte';

const input = () => page.getByRole('combobox', { name: 'Status' });
const open = () => page.getByRole('option', { name: /^Open/ });

afterEach(() => {
	delete document.body.dataset.clicked;
	delete document.body.dataset.closedClicked;
	delete document.body.dataset.closedMoved;
});

describe('Combobox.Item', () => {
	it('hands its selected and active state to its children', async () => {
		render(Harness);
		await input().click();

		await expect.element(open()).toHaveTextContent('Open selected active');
		await page.getByRole('option', { name: 'Closed' }).hover();
		await expect.element(open()).toHaveTextContent('Open selected idle');
	});

	it('passes its class and native attributes to the option', async () => {
		render(Harness);
		await input().click();

		await expect.element(open()).toHaveClass('extra', 'item');
		await expect.element(open()).toHaveAttribute('data-kind', 'status');
	});

	it('calls the click handler it was given', async () => {
		render(Harness);
		await input().click();
		await open().click();

		expect(document.body.dataset.clicked).toBe('open');
	});

	it('shows its label in the input once chosen', async () => {
		render(Harness);

		await expect.element(input()).toHaveValue('Open issue');
	});

	it('cannot be chosen when disabled', async () => {
		render(Harness, { disabled: true });
		await input().click();

		const closed = page.getByRole('option', { name: 'Closed' });
		await expect.element(closed).toHaveAttribute('aria-disabled', 'true');
		await closed.click({ force: true });

		await expect.element(input()).toHaveValue('Open issue');
	});

	it('does not call its handlers when disabled', async () => {
		render(Harness, { disabled: true });
		await input().click();

		await page.getByRole('option', { name: 'Closed' }).click({ force: true });

		expect(document.body.dataset.closedClicked).toBeUndefined();
		expect(document.body.dataset.closedMoved).toBeUndefined();
	});

	it('calls its handlers when enabled', async () => {
		render(Harness);
		await input().click();

		await page.getByRole('option', { name: 'Closed' }).click();

		expect(document.body.dataset.closedClicked).toBe('yes');
		expect(document.body.dataset.closedMoved).toBe('yes');
	});
});
