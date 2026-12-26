import { page } from 'vitest/browser';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { createRawSnippet } from 'svelte';

import H1 from '#lib/primitives/typography/h1/H1.svelte';

const children = createRawSnippet(() => ({ render: () => '<span>Heading 1</span>' }));

describe('H1', () => {
	it('renders its content as a level 1 heading', async () => {
		render(H1, { children });
		await expect
			.element(page.getByRole('heading', { level: 1, name: 'Heading 1' }))
			.toBeInTheDocument();
	});

	it('carries no outer margin, so the layout around it spaces it', async () => {
		render(H1, {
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
