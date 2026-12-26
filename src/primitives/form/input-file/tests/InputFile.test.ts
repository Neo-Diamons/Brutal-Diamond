import { page } from 'vitest/browser';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import '#lib/styles/index.css';
import InputFile from '#lib/primitives/form/input-file/InputFile.svelte';
import { text, pixel } from './helpers';

describe('InputFile', () => {
	it('associates the label with the file input', async () => {
		render(InputFile, { id: 'cv', label: 'Resume' });
		const input = page.getByLabelText('Resume');

		await expect.element(input).toBeInTheDocument();
		expect(input.element().getAttribute('type')).toBe('file');
	});

	it('gives each input its own generated id', async () => {
		render(InputFile, { label: 'First' });
		render(InputFile, { label: 'Second' });
		const first = page.getByLabelText('First').element().id;
		const second = page.getByLabelText('Second').element().id;
		expect(first).not.toBe('');
		expect(first).not.toBe(second);
	});

	it('prompts for one file or several depending on multiple', async () => {
		render(InputFile, { label: 'One' });
		render(InputFile, { label: 'Many', multiple: true });

		await expect.element(page.getByText('Drop a file here or click to browse')).toBeVisible();
		await expect.element(page.getByText('Drop files here or click to browse')).toBeVisible();
	});

	it('lists a chosen file with its name and size', async () => {
		render(InputFile, { label: 'Resume' });

		await page.getByLabelText('Resume').upload(text('cv.txt', 'x'.repeat(2048)));

		await expect.element(page.getByText('cv.txt')).toBeVisible();
		await expect.element(page.getByText('2.0 KB')).toBeVisible();
	});

	it('shows a single file inside the drop zone', async () => {
		render(InputFile, { label: 'Resume' });

		await page.getByLabelText('Resume').upload(text('cv.txt'));

		await expect.element(page.getByText('cv.txt')).toBeVisible();
		expect(document.querySelector('.dropzone .file')).not.toBeNull();
		expect(document.querySelector('.field-group > .files')).toBeNull();
	});

	it('lists several files below the drop zone', async () => {
		render(InputFile, { label: 'Docs', multiple: true });

		await page.getByLabelText('Docs').upload(text('a.txt'));

		expect(document.querySelector('.dropzone .file')).toBeNull();
		expect(document.querySelector('.field-group > .files .file')).not.toBeNull();
	});

	it('replaces the file when multiple is off', async () => {
		render(InputFile, { label: 'Resume' });
		const input = page.getByLabelText('Resume');

		await input.upload(text('a.txt'));
		await input.upload(text('b.txt'));

		await expect.element(page.getByText('b.txt')).toBeVisible();
		expect(page.getByText('a.txt').query()).toBeNull();
	});

	it('keeps adding files when multiple is on', async () => {
		render(InputFile, { label: 'Docs', multiple: true });
		const input = page.getByLabelText('Docs');

		await input.upload(text('a.txt'));
		await input.upload(text('b.txt'));

		expect(page.getByRole('listitem').elements()).toHaveLength(2);
		await expect.element(page.getByText('a.txt')).toBeVisible();
		await expect.element(page.getByText('b.txt')).toBeVisible();
	});

	it('removes a file from the list', async () => {
		render(InputFile, { label: 'Docs', multiple: true });
		await page.getByLabelText('Docs').upload([text('a.txt'), text('b.txt')]);

		await page.getByRole('button', { name: 'Remove a.txt' }).click();

		expect(page.getByText('a.txt').query()).toBeNull();
		await expect.element(page.getByText('b.txt')).toBeVisible();
	});

	it('previews an image and shows an extension badge for other files', async () => {
		render(InputFile, { label: 'Docs', multiple: true });
		await page.getByLabelText('Docs').upload([pixel(), text('notes.txt')]);

		await expect.element(page.getByText('notes.txt')).toBeVisible();
		await expect
			.poll(() => document.querySelector('.file img')?.getAttribute('src'))
			.toMatch(/^blob:/);
		expect(document.querySelector('.file .ext')?.textContent).toBe('txt');
	});

	it('refuses files that do not match accept', async () => {
		render(InputFile, { label: 'Photos', accept: 'image/*' });

		await page.getByLabelText('Photos').upload(text('notes.txt'));

		await expect
			.element(page.getByRole('alert'))
			.toHaveTextContent('notes.txt: file type not accepted.');
		expect(page.getByRole('listitem').query()).toBeNull();
	});

	it('accepts files by extension', async () => {
		render(InputFile, { label: 'Docs', accept: '.txt' });

		await page.getByLabelText('Docs').upload(text('ok.txt'));

		await expect.element(page.getByText('ok.txt')).toBeVisible();
	});

	it('refuses files above maxSize', async () => {
		render(InputFile, { label: 'Docs', maxSize: 1024 });

		await page.getByLabelText('Docs').upload(text('big.txt', 'x'.repeat(2048)));

		await expect.element(page.getByRole('alert')).toHaveTextContent('big.txt: larger than 1.0 KB.');
		expect(page.getByRole('listitem').query()).toBeNull();
	});

	it('refuses files beyond maxFiles', async () => {
		render(InputFile, { label: 'Docs', multiple: true, maxFiles: 1 });

		await page.getByLabelText('Docs').upload([text('a.txt'), text('b.txt')]);

		await expect.element(page.getByRole('alert')).toHaveTextContent('b.txt: no more than 1 files.');
		await expect.element(page.getByText('a.txt')).toBeVisible();
	});

	it('flags the input as invalid while errors are shown', async () => {
		render(InputFile, { label: 'Photos', accept: 'image/*' });
		const input = page.getByLabelText('Photos');

		await input.upload(text('notes.txt'));

		await expect.element(input).toHaveAttribute('aria-invalid', 'true');
	});

	it('is no longer required once a file is chosen', async () => {
		render(InputFile, { label: 'Resume', required: true });
		const input = page.getByLabelText(/Resume/);
		await expect.element(input).toBeRequired();

		await input.upload(text('cv.txt'));

		await expect.element(input).not.toBeRequired();
	});

	it('disables the input and the remove buttons', async () => {
		render(InputFile, { label: 'Resume', disabled: true, files: [text('cv.txt')] });

		await expect.element(page.getByLabelText('Resume')).toBeDisabled();
		await expect.element(page.getByRole('button', { name: 'Remove cv.txt' })).toBeDisabled();
	});

	it('forwards onchange to the consumer', async () => {
		let calls = 0;
		render(InputFile, { label: 'Resume', onchange: () => calls++ });

		await page.getByLabelText('Resume').upload(text('cv.txt'));

		expect(calls).toBe(1);
	});
});

describe('InputFile accessibility', () => {
	it('announces added and removed files', async () => {
		render(InputFile, { label: 'Docs', multiple: true });
		const status = page.getByRole('status');

		await page.getByLabelText('Docs').upload([text('a.txt'), text('b.txt')]);
		await expect.element(status).toHaveTextContent('2 files added');

		await page.getByRole('button', { name: 'Remove a.txt' }).click();
		await expect.element(status).toHaveTextContent('a.txt removed');
	});

	it('says "1 file added" for one file', async () => {
		render(InputFile, { label: 'Docs' });

		await page.getByLabelText('Docs').upload(text('a.txt'));

		await expect.element(page.getByRole('status')).toHaveTextContent('1 file added');
	});

	it('moves the focus to the next remove button after removing a file', async () => {
		render(InputFile, { label: 'Docs', multiple: true });
		await page.getByLabelText('Docs').upload([text('a.txt'), text('b.txt'), text('c.txt')]);

		await page.getByRole('button', { name: 'Remove a.txt' }).click();

		await expect.element(page.getByRole('button', { name: 'Remove b.txt' })).toHaveFocus();
	});

	it('moves the focus to the previous one after removing the last file of the list', async () => {
		render(InputFile, { label: 'Docs', multiple: true });
		await page.getByLabelText('Docs').upload([text('a.txt'), text('b.txt')]);

		await page.getByRole('button', { name: 'Remove b.txt' }).click();

		await expect.element(page.getByRole('button', { name: 'Remove a.txt' })).toHaveFocus();
	});

	it('moves the focus back to the input after removing the only file', async () => {
		render(InputFile, { label: 'Docs' });
		await page.getByLabelText('Docs').upload(text('a.txt'));

		await page.getByRole('button', { name: 'Remove a.txt' }).click();

		await expect.element(page.getByLabelText('Docs')).toHaveFocus();
	});
});
