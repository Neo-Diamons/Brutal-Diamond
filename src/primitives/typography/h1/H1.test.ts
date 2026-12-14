import { page } from 'vitest/browser';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { createRawSnippet } from 'svelte';

import H1 from './H1.svelte';

const children = createRawSnippet(() => ({ render: () => '<span>Heading 1</span>' }));

describe('H1', () => {
	it('renders its content as a level 1 heading', async () => {
		render(H1, { children });
		await expect
			.element(page.getByRole('heading', { level: 1, name: 'Heading 1' }))
			.toBeInTheDocument();
	});
});
