import { page } from 'vitest/browser';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';

import '#lib/styles/index.css';
import ListOrdered from './harness/ListOrdered.test.svelte';

const row = (index: number) => page.getByRole('listitem').nth(index);

describe('ordered List', () => {
	it('numbers the items that have no badge of their own', async () => {
		render(ListOrdered);

		await expect.element(row(0)).toHaveClass('numbered');
		await expect.element(row(1).getByText('9')).toBeVisible();
		expect(row(1).element().querySelector('.number')).toBeNull();
	});

	it('stops numbering its items once unordered', async () => {
		const { rerender } = await render(ListOrdered);

		await rerender({ ordered: false });

		await expect.element(row(0)).not.toHaveClass('numbered');
	});
});
