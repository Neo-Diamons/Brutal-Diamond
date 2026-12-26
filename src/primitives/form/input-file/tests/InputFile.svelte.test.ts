import { describe, expect, it } from 'vitest';
import { page } from 'vitest/browser';
import { render } from 'vitest-browser-svelte';

import '#lib/styles/index.css';
import InputFile, { type InputFileStatus } from '#lib/primitives/form/input-file/InputFile.svelte';

describe('InputFile upload status updates', () => {
	it('follows the upload from progress to error to done', async () => {
		let upload = $state<InputFileStatus>({ progress: 10 });
		await render(InputFile, { label: 'Docs', multiple: true, status: () => upload });
		await page.getByLabelText('Docs').upload(new File(['a'], 'a.txt', { type: 'text/plain' }));
		const bar = page.getByRole('progressbar', { name: 'a.txt' });
		await expect.element(bar).toHaveAttribute('value', '10');

		upload = { progress: 80 };
		await expect.element(bar).toHaveAttribute('value', '80');

		upload = { error: 'Upload failed' };
		await expect.element(page.getByText('Upload failed')).toBeVisible();
		await expect.element(bar).not.toBeInTheDocument();

		upload = { done: true };
		await expect.element(page.getByText(/Uploaded/)).toBeVisible();
		await expect.element(page.getByText('Upload failed')).not.toBeInTheDocument();
	});
});
