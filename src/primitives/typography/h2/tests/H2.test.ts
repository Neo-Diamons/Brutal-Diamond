import { page } from 'vitest/browser';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { createRawSnippet } from 'svelte';

import H2 from '#lib/primitives/typography/h2/H2.svelte';

const children = createRawSnippet(() => ({ render: () => '<span>Heading 2</span>' }));

describe('H2', () => {
	it('renders its content as a level 2 heading', async () => {
		render(H2, { children });
		await expect
			.element(page.getByRole('heading', { level: 2, name: 'Heading 2' }))
			.toBeInTheDocument();
	});

	it('carries no outer margin, so the layout around it spaces it', async () => {
		render(H2, {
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
