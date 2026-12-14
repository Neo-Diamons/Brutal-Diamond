import { page } from 'vitest/browser';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { createRawSnippet } from 'svelte';

import P from './P.svelte';

const children = createRawSnippet(() => ({ render: () => '<span>Body copy</span>' }));

describe('P', () => {
	it('renders its content as a paragraph', async () => {
		render(P, { children });
		await expect
			.element(page.getByRole('paragraph').filter({ hasText: 'Body copy' }))
			.toBeInTheDocument();
	});
});
