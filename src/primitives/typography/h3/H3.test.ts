import { page } from 'vitest/browser';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { createRawSnippet } from 'svelte';

import H3 from './H3.svelte';

const children = createRawSnippet(() => ({ render: () => '<span>Heading 3</span>' }));

describe('H3', () => {
	it('renders its content as a level 3 heading', async () => {
		render(H3, { children });
		await expect
			.element(page.getByRole('heading', { level: 3, name: 'Heading 3' }))
			.toBeInTheDocument();
	});
});
