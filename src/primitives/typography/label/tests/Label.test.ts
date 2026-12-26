import { page } from 'vitest/browser';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { createRawSnippet } from 'svelte';

import Label from '#lib/primitives/typography/label/Label.svelte';

const children = createRawSnippet(() => ({ render: () => '<span>Label</span>' }));
const label = () => page.getByText('Label').element().closest('label');

describe('Label', () => {
	it('renders its content as a <label>', async () => {
		render(Label, { children });
		expect(label()).not.toBeNull();
	});

	it('shows a decorative asterisk before the text when required', async () => {
		render(Label, { children, required: true });

		const star = page.getByText('*');
		await expect.element(star).toHaveAttribute('aria-hidden', 'true');
		expect(label()?.firstElementChild).toBe(star.element());
	});

	it('shows no asterisk by default', async () => {
		render(Label, { children });
		await expect.element(page.getByText('*')).not.toBeInTheDocument();
	});
});
