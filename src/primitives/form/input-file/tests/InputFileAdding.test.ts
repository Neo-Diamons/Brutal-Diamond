import { page } from 'vitest/browser';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import '#lib/styles/index.css';
import InputFile from '#lib/primitives/form/input-file/InputFile.svelte';
import { text } from './helpers';

const dragEvent = (type: string, files: File[]) => {
	const dataTransfer = new DataTransfer();
	for (const file of files) dataTransfer.items.add(file);
	return new DragEvent(type, { dataTransfer, bubbles: true, cancelable: true });
};

const pasteEvent = (files: File[]) => {
	const clipboardData = new DataTransfer();
	for (const file of files) clipboardData.items.add(file);
	return new ClipboardEvent('paste', { clipboardData, bubbles: true, cancelable: true });
};

describe('InputFile rejections', () => {
	it('reports each refused file and its reason to onreject', async () => {
		const calls: { name: string; reason: string }[][] = [];
		render(InputFile, {
			label: 'Docs',
			multiple: true,
			accept: '.txt',
			maxSize: 4,
			maxFiles: 1,
			onreject: (rejections: { file: File; reason: string }[]) =>
				calls.push(rejections.map(({ file, reason }) => ({ name: file.name, reason })))
		});

		await page
			.getByLabelText('Docs')
			.upload([
				text('ok.txt', 'ok'),
				text('second.txt', 'ok'),
				text('big.txt', 'too big'),
				new File(['x'], 'pic.png', { type: 'image/png' })
			]);

		expect(calls).toEqual([
			[
				{ name: 'second.txt', reason: 'count' },
				{ name: 'big.txt', reason: 'size' },
				{ name: 'pic.png', reason: 'type' }
			]
		]);
	});

	it('does not call onreject when every file is valid', async () => {
		let calls = 0;
		render(InputFile, { label: 'Docs', onreject: () => calls++ });

		await page.getByLabelText('Docs').upload(text('a.txt'));

		expect(calls).toBe(0);
	});

	it('clears the errors once a valid file is chosen', async () => {
		render(InputFile, { label: 'Photos', accept: 'image/*' });
		const input = page.getByLabelText('Photos');

		await input.upload(text('notes.txt'));
		await expect.element(page.getByRole('alert')).toBeVisible();
		await input.upload(new File(['x'], 'ok.png', { type: 'image/png' }));

		expect(page.getByRole('alert').query()).toBeNull();
	});

	it('links the input to its errors and keeps the consumer description', async () => {
		render(InputFile, {
			label: 'Photos',
			accept: 'image/*',
			'aria-describedby': 'help'
		});
		const input = page.getByLabelText('Photos');
		expect(input.element().getAttribute('aria-describedby')).toBe('help');

		await input.upload(text('notes.txt'));

		const described = input.element().getAttribute('aria-describedby') ?? '';
		expect(described.split(' ')).toContain('help');
		expect(document.getElementById(described.split(' ')[1])?.textContent).toContain('notes.txt');
	});
});

describe('InputFile drag and drop', () => {
	it('invites to drop while accepted files are dragged over', async () => {
		render(InputFile, { label: 'Photos', accept: 'image/*' });
		const input = page.getByLabelText('Photos').element();

		input.dispatchEvent(dragEvent('dragenter', [new File(['x'], 'a.png', { type: 'image/png' })]));

		await expect.element(page.getByText('Drop to add')).toBeVisible();
		input.dispatchEvent(dragEvent('dragleave', []));
		await expect.element(page.getByText('Drop a file here or click to browse')).toBeVisible();
	});

	it('warns while files that cannot be accepted are dragged over', async () => {
		render(InputFile, { label: 'Photos', accept: 'image/*' });
		const input = page.getByLabelText('Photos').element();

		input.dispatchEvent(dragEvent('dragenter', [new File(['x'], 'a.mp4', { type: 'video/mp4' })]));

		await expect.element(page.getByText('This file type is not accepted')).toBeVisible();
		expect(document.querySelector('.dropzone.invalid')).not.toBeNull();
		input.dispatchEvent(dragEvent('drop', []));
		await expect.poll(() => document.querySelector('.dropzone.invalid')).toBeNull();
	});

	it('ignores a drag event that carries no data transfer', async () => {
		render(InputFile, { label: 'Photos' });

		page.getByLabelText('Photos').element().dispatchEvent(new Event('dragenter'));

		expect(document.querySelector('.dropzone.dragging')).toBeNull();
	});

	it('ignores drags that carry no file', async () => {
		render(InputFile, { label: 'Photos' });
		const input = page.getByLabelText('Photos').element();

		input.dispatchEvent(dragEvent('dragenter', []));

		expect(document.querySelector('.dropzone.dragging')).toBeNull();
	});
});

describe('InputFile paste', () => {
	it('adds the files pasted from the clipboard', async () => {
		render(InputFile, { label: 'Docs', multiple: true });
		const input = page.getByLabelText('Docs').element();
		const event = pasteEvent([text('pasted.txt')]);

		input.dispatchEvent(event);

		await expect.element(page.getByText('pasted.txt')).toBeVisible();
		expect(event.defaultPrevented).toBe(true);
	});

	it('ignores a paste without files so text can still be pasted', async () => {
		render(InputFile, { label: 'Docs', multiple: true });
		const event = pasteEvent([]);

		page.getByLabelText('Docs').element().dispatchEvent(event);

		expect(event.defaultPrevented).toBe(false);
		expect(page.getByRole('listitem').query()).toBeNull();
	});

	it('ignores a paste while disabled', async () => {
		render(InputFile, { label: 'Docs', disabled: true });

		page
			.getByLabelText('Docs')
			.element()
			.dispatchEvent(pasteEvent([text('pasted.txt')]));

		expect(page.getByRole('listitem').query()).toBeNull();
	});

	it('ignores a paste event that carries no clipboard data', async () => {
		render(InputFile, { label: 'Docs', multiple: true });
		const event = new Event('paste', { bubbles: true, cancelable: true });

		page.getByLabelText('Docs').element().dispatchEvent(event);

		expect(event.defaultPrevented).toBe(false);
		expect(page.getByRole('listitem').query()).toBeNull();
	});

	it('skips a file that is pasted twice', async () => {
		render(InputFile, { label: 'Docs', multiple: true });
		const input = page.getByLabelText('Docs').element();
		const file = text('same.txt');

		input.dispatchEvent(pasteEvent([file]));
		input.dispatchEvent(pasteEvent([file]));

		await expect.element(page.getByText('same.txt')).toBeVisible();
		expect(page.getByRole('listitem').elements()).toHaveLength(1);
	});
});
