import { page } from 'vitest/browser';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { createRawSnippet } from 'svelte';

import H3 from '#lib/primitives/typography/h3/H3.svelte';

const children = createRawSnippet(() => ({ render: () => '<span>Heading 3</span>' }));

describe('H3', () => {
	it('renders its content as a level 3 heading', async () => {
		render(H3, { children });
		await expect
			.element(page.getByRole('heading', { level: 3, name: 'Heading 3' }))
			.toBeInTheDocument();
	});

	it('carries no outer margin, so the layout around it spaces it', async () => {
		render(H3, {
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
