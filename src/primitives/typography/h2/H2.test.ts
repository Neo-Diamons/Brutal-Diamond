import { page } from 'vitest/browser';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { createRawSnippet } from 'svelte';

import H2 from './H2.svelte';

const children = createRawSnippet(() => ({ render: () => '<span>Heading 2</span>' }));

describe('H2', () => {
	it('renders its content as a level 2 heading', async () => {
		render(H2, { children });
		await expect
			.element(page.getByRole('heading', { level: 2, name: 'Heading 2' }))
			.toBeInTheDocument();
	});
});
