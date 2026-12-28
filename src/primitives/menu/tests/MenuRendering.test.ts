import { page } from 'vitest/browser';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import '#lib/styles/index.css';
import CheckboxHarness from './harness/MenuUncontrolledCheckbox.test.svelte';
import { trigger } from './helpers';

const grid = () => page.getByRole('menuitemcheckbox', { name: 'Grid', includeHidden: true });

describe('Menu rendering', () => {
	it('renders its items when first opened and keeps their state once closed', async () => {
		render(CheckboxHarness, { open: false });
		await expect.element(grid()).not.toBeInTheDocument();

		await trigger().click();
		await grid().click();
		await expect.element(trigger()).toHaveAttribute('aria-expanded', 'false');
		await expect.element(grid()).toBeInTheDocument();
		await trigger().click();

		await expect.element(grid()).toHaveAttribute('aria-checked', 'true');
	});
});
