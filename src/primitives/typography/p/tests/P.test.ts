import { page } from 'vitest/browser';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { createRawSnippet } from 'svelte';

import P from '#lib/primitives/typography/p/P.svelte';

const children = createRawSnippet(() => ({ render: () => '<span>Body copy</span>' }));

describe('P', () => {
	it('renders its content as a paragraph', async () => {
		render(P, { children });
		await expect
			.element(page.getByRole('paragraph').filter({ hasText: 'Body copy' }))
			.toBeInTheDocument();
	});

	it('carries no outer margin, so the layout around it spaces it', async () => {
		render(P, {
			'data-testid': 'text',
			children: createRawSnippet(() => ({ render: () => '<span>Text</span>' }))
		});
		const style = getComputedStyle(page.getByTestId('text').element());

		expect(style.marginTop).toBe('0px');
		expect(style.marginBottom).toBe('0px');
		expect(style.marginInlineStart).toBe('0px');
		expect(style.marginInlineEnd).toBe('0px');
	});
});
