import { page } from 'vitest/browser';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';

import '#lib/styles/index.css';
import { getNarrow } from '#lib/utils/narrow/narrow-context';
import Deep from './harness/NarrowDeep.test.svelte';
import Harness from './harness/Narrow.test.svelte';

describe('getNarrow', () => {
	it('is read by content deeper than the children snippet', async () => {
		render(Harness, { width: '20rem' });
		await expect.element(page.getByText('deep narrow')).toBeVisible();
	});

	it('follows a container that is wide', async () => {
		render(Harness, { width: '60rem' });
		await expect.element(page.getByText('deep wide')).toBeVisible();
	});

	it('answers for the closest container, not an outer one', async () => {
		render(Harness, { width: '20rem', nested: true });
		await expect.element(page.getByText('deep narrow')).toBeVisible();
		await expect.element(page.getByText('deep wide')).toBeVisible();
	});

	it('is false outside any container', async () => {
		render(Deep);
		await expect.element(page.getByText('deep wide')).toBeVisible();
		expect(typeof getNarrow).toBe('function');
	});
});
