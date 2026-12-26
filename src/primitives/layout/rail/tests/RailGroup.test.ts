import { createRawSnippet } from 'svelte';
import { page } from 'vitest/browser';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';

import '#lib/styles/index.css';
import RailGroup from '#lib/primitives/layout/rail/RailGroup.svelte';
import Harness from './harness/RailGroup.test.svelte';

const entry = createRawSnippet(() => ({ render: () => '<li><a href="#a">Alpha</a></li>' }));

const dividerWidth = (testId: string) =>
	getComputedStyle(page.getByTestId(testId).element()).borderTopWidth;

describe('Rail.Group', () => {
	it('names the group from its label', async () => {
		render(RailGroup, { label: 'Mail', children: entry });

		await expect.element(page.getByRole('list', { name: 'Mail' })).toBeVisible();
		await expect.element(page.getByRole('link', { name: 'Alpha' })).toBeVisible();
	});

	it('draws a divider only on a group that asks for one', async () => {
		render(Harness);

		expect(dividerWidth('first')).toBe('0px');
		expect(dividerWidth('second')).not.toBe('0px');
	});

	it('spaces a group from the previous one', async () => {
		render(Harness);

		expect(getComputedStyle(page.getByTestId('first').element()).marginTop).toBe('0px');
		expect(getComputedStyle(page.getByTestId('second').element()).marginTop).not.toBe('0px');
	});
});
