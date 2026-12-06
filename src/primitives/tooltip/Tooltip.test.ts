import { page, userEvent } from 'vitest/browser';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { createRawSnippet } from 'svelte';

import Tooltip from './Tooltip.svelte';

const trigger = createRawSnippet<[{ describedby: string }]>((args) => ({
	render: () => `<button type="button" aria-describedby="${args().describedby}">Publish</button>`
}));
const children = createRawSnippet(() => ({
	render: () => '<span>Publish to <strong>production</strong></span>'
}));

const button = () => page.getByRole('button', { name: 'Publish' });

describe('Tooltip', () => {
	it('is hidden until its trigger is hovered', async () => {
		render(Tooltip, { trigger, children });
		await expect.element(page.getByRole('tooltip')).not.toBeInTheDocument();

		await button().hover();

		await expect.element(page.getByRole('tooltip')).toBeVisible();
	});

	it('renders the content it is given', async () => {
		render(Tooltip, { trigger, children });
		await button().hover();

		await expect.element(page.getByText('production')).toBeVisible();
	});

	it('hides when the pointer leaves', async () => {
		render(Tooltip, { trigger, children });
		await button().hover();
		await userEvent.unhover(button());

		await expect.element(page.getByRole('tooltip')).not.toBeInTheDocument();
	});

	it('shows on keyboard focus and hides on blur', async () => {
		render(Tooltip, { trigger, children });

		button().element().focus();
		await expect.element(page.getByRole('tooltip')).toBeVisible();

		button().element().blur();
		await expect.element(page.getByRole('tooltip')).not.toBeInTheDocument();
	});

	it('hides on Escape', async () => {
		render(Tooltip, { trigger, children });
		button().element().focus();
		await expect.element(page.getByRole('tooltip')).toBeVisible();
		await userEvent.keyboard('{Escape}');

		await expect.element(page.getByRole('tooltip')).not.toBeInTheDocument();
	});

	it('describes its trigger', async () => {
		render(Tooltip, { trigger, children });

		await expect.element(button()).toHaveAccessibleDescription('Publish to production');
	});

	it('waits for the delay before showing on hover', async () => {
		render(Tooltip, { delay: 300, trigger, children });
		await button().hover();
		await expect.element(page.getByRole('tooltip')).not.toBeInTheDocument();

		await expect.element(page.getByRole('tooltip')).toBeVisible();
	});

	it('does not show when the pointer leaves before the delay', async () => {
		render(Tooltip, { delay: 300, trigger, children });
		await button().hover();
		await userEvent.unhover(button());
		await new Promise((resolve) => setTimeout(resolve, 450));

		await expect.element(page.getByRole('tooltip')).not.toBeInTheDocument();
	});
});
