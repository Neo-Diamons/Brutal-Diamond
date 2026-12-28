import { page, userEvent } from 'vitest/browser';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import '#lib/styles/index.css';
import Harness from './harness/SelectData.test.svelte';
import GroupedHarness from './harness/SelectGroupedData.test.svelte';
import { openWithClick, trigger } from './helpers';

const option = (name: string) => page.getByRole('option', { name, includeHidden: true });

describe('Select given items', () => {
	it('names the chosen item before any item is created', async () => {
		render(Harness, { value: 'cherry' });

		await expect.element(trigger()).toHaveTextContent('Cherry');
		await expect.element(option('Apple')).not.toBeInTheDocument();
	});

	it('creates its items when opened and keeps them once closed', async () => {
		render(Harness);
		await openWithClick();
		await option('Cherry').click();

		await expect.element(trigger()).toHaveTextContent('Cherry');
		await expect.element(option('Apple')).toBeInTheDocument();
	});

	it('skips a disabled item with the keyboard on the first opening', async () => {
		render(Harness);
		(trigger().element() as HTMLElement).focus();
		await userEvent.keyboard('{ArrowDown}{ArrowDown}{Enter}');

		await expect.element(trigger()).toHaveTextContent('Cherry');
	});

	it('finds an item by typing before it was ever opened', async () => {
		render(Harness);
		(trigger().element() as HTMLElement).focus();
		await userEvent.keyboard('c{Enter}');

		await expect.element(trigger()).toHaveTextContent('Cherry');
	});

	it('searches the items of a combobox', async () => {
		render(Harness, { kind: 'combobox', value: 'apple' });
		await expect.element(trigger()).toHaveValue('Apple');

		await trigger().fill('che');
		await expect.element(option('Cherry')).toBeVisible();
		await expect.element(option('Apple')).not.toBeVisible();
		await userEvent.keyboard('{Enter}');
		await expect.element(trigger()).toHaveValue('Cherry');

		await trigger().fill('zzz');
		await expect.element(page.getByText('No results')).toBeVisible();
	});

	it.each(['select', 'combobox'] as const)(
		'warns when a %s is given both items and children',
		async (kind) => {
			const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
			render(Harness, { kind, both: true });

			await expect.poll(() => warn.mock.calls.length).toBeGreaterThan(0);

			expect(warn.mock.calls[0][0]).toContain('not both');
			warn.mockRestore();
		}
	);

	it('shows grouped items under their titles and walks them in order', async () => {
		render(GroupedHarness);
		(trigger().element() as HTMLElement).focus();
		await userEvent.keyboard('{ArrowDown}');
		const fruits = page.getByRole('group', { name: 'Fruits' });
		await expect.element(fruits.getByRole('option', { name: 'Apple' })).toBeVisible();

		await userEvent.keyboard('{End}{Enter}');

		await expect.element(trigger()).toHaveTextContent('Apple');
	});

	it('finds a grouped item by typing before it was ever opened', async () => {
		render(GroupedHarness);
		(trigger().element() as HTMLElement).focus();
		await userEvent.keyboard('c{Enter}');

		await expect.element(trigger()).toHaveTextContent('Carrot');
	});

	it('hides the groups without a match while searching', async () => {
		render(GroupedHarness, { kind: 'combobox' });
		await trigger().fill('car');

		await expect.element(page.getByRole('group', { name: 'Vegetables' })).toBeVisible();
		await expect.element(page.getByRole('group', { name: 'Fruits' })).not.toBeInTheDocument();
	});

	it.each(['select', 'combobox'] as const)(
		'chooses several items of a %s, naming those chosen before it opens',
		async (kind) => {
			render(GroupedHarness, { kind, multiple: true, value: ['carrot'] });
			const chosen = page.getByRole('list', { name: 'Selected' });
			await expect.element(chosen).toHaveTextContent('Carrot');

			await trigger().click();
			await page.getByRole('option', { name: 'Apple' }).click();

			await expect.element(chosen).toHaveTextContent('CarrotApple');
			await expect.element(trigger()).toHaveAttribute('aria-expanded', 'true');
		}
	);
});
