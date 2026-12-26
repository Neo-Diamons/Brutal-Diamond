import { createRawSnippet } from 'svelte';
import { page } from 'vitest/browser';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';

import '#lib/styles/index.css';
import SidebarGroup from '#lib/primitives/layout/sidebar/SidebarGroup.svelte';

const glyph = createRawSnippet(() => ({
	render: () => '<svg data-testid="glyph" width="16" height="16"></svg>'
}));

describe('icon', () => {
	it('shows the icon before the title without adding to the button name', async () => {
		render(SidebarGroup, { title: 'Savings', icon: glyph });

		await expect.element(page.getByTestId('glyph')).toBeVisible();
		await expect.element(page.getByRole('button', { name: 'Savings', exact: true })).toBeVisible();
	});

	it('renders no icon wrapper when none is given', async () => {
		render(SidebarGroup, { title: 'Savings' });

		await expect.element(page.getByTestId('glyph')).not.toBeInTheDocument();
	});

	it('keeps the icon upright when the group is folded', async () => {
		render(SidebarGroup, { title: 'Savings', icon: glyph, open: false });

		const transform = getComputedStyle(page.getByTestId('glyph').element()).transform;

		expect(transform).toBe('none');
	});
});
