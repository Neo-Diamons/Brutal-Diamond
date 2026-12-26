import { page } from 'vitest/browser';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { createRawSnippet } from 'svelte';

import Caption from '#lib/primitives/typography/caption/Caption.svelte';

const children = createRawSnippet(() => ({ render: () => '<span>Caption</span>' }));

describe('Caption', () => {
	it('renders its content', async () => {
		render(Caption, { children });
		await expect.element(page.getByText('Caption')).toBeVisible();
	});
});
