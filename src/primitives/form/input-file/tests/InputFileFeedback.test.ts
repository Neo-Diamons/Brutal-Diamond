import { page } from 'vitest/browser';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import '#lib/styles/index.css';
import InputFile from '#lib/primitives/form/input-file/InputFile.svelte';
import { text, pixel } from './helpers';

describe('InputFile messages', () => {
	it('rewords the prompt, the hints and the errors', async () => {
		render(InputFile, {
			label: 'Photos',
			accept: 'image/*',
			maxSize: 1024,
			messages: {
				prompt: 'Déposez vos photos',
				accepted: (accept: string) => `Types : ${accept}`,
				maxSize: (size: string) => `Maximum ${size}`,
				rejectedType: (name: string) => `${name} : type refusé`
			}
		});

		await expect.element(page.getByText('Déposez vos photos')).toBeVisible();
		await expect.element(page.getByText('Types : image/* · Maximum 1.0 KB')).toBeVisible();

		await page.getByLabelText('Photos').upload(text('notes.txt'));

		await expect.element(page.getByRole('alert')).toHaveTextContent('notes.txt : type refusé');
	});

	it('rewords the size, count, remove and replace texts', async () => {
		render(InputFile, {
			label: 'Docs',
			multiple: true,
			maxSize: 2,
			maxFiles: 1,
			messages: {
				rejectedSize: (name: string, max: string) => `${name} > ${max}`,
				rejectedCount: (name: string, max: number) => `${name} / ${max}`,
				remove: (name: string) => `Supprimer ${name}`
			}
		});
		const input = page.getByLabelText('Docs');

		await input.upload([text('a.txt', 'ok'), text('b.txt', 'ok'), text('c.txt', 'too big')]);

		await expect.element(page.getByText('b.txt / 1')).toBeVisible();
		await expect.element(page.getByText('c.txt > 2 B')).toBeVisible();
		await expect.element(page.getByRole('button', { name: 'Supprimer a.txt' })).toBeVisible();
	});

	it('rewords the replace caption of a single file', async () => {
		render(InputFile, { label: 'Resume', messages: { replace: 'Remplacer' } });

		await page.getByLabelText('Resume').upload(text('cv.txt'));

		await expect.element(page.getByText('Remplacer')).toBeVisible();
	});
});

describe('InputFile upload status', () => {
	it('shows the progress of an upload', async () => {
		render(InputFile, {
			label: 'Docs',
			multiple: true,
			status: () => ({ progress: 40 })
		});

		await page.getByLabelText('Docs').upload(text('a.txt'));

		const bar = page.getByRole('progressbar', { name: 'a.txt' });
		await expect.element(bar).toHaveAttribute('value', '40');
	});

	it('shows an error instead of the progress', async () => {
		render(InputFile, {
			label: 'Docs',
			multiple: true,
			status: () => ({ progress: 40, error: 'Upload failed' })
		});

		await page.getByLabelText('Docs').upload(text('a.txt'));

		await expect.element(page.getByText('Upload failed')).toBeVisible();
		expect(page.getByRole('progressbar').query()).toBeNull();
		expect(document.querySelector('.file.failed')).not.toBeNull();
	});

	it('marks a finished upload', async () => {
		render(InputFile, {
			label: 'Docs',
			multiple: true,
			status: () => ({ progress: 100, done: true })
		});

		await page.getByLabelText('Docs').upload(text('a.txt'));

		await expect.element(page.getByText(/Uploaded/)).toBeVisible();
		expect(page.getByRole('progressbar').query()).toBeNull();
	});

	it('shows the size without a progress bar or upload mark for an empty status', async () => {
		render(InputFile, { label: 'Docs', multiple: true, status: () => ({}) });

		await page.getByLabelText('Docs').upload(text('a.txt'));

		await expect.element(page.getByText('a.txt')).toBeVisible();
		expect(page.getByText(/Uploaded/).query()).toBeNull();
		expect(page.getByRole('progressbar').query()).toBeNull();
	});

	it('shows an error that comes without any progress', async () => {
		render(InputFile, {
			label: 'Docs',
			multiple: true,
			status: () => ({ error: 'Too heavy' })
		});

		await page.getByLabelText('Docs').upload(text('a.txt'));

		await expect.element(page.getByText('Too heavy')).toBeVisible();
		expect(page.getByText(/Uploaded/).query()).toBeNull();
	});

	it('shows nothing extra without a status', async () => {
		render(InputFile, { label: 'Docs', multiple: true, status: () => undefined });

		await page.getByLabelText('Docs').upload(text('a.txt'));

		await expect.element(page.getByText('a.txt')).toBeVisible();
		expect(page.getByRole('progressbar').query()).toBeNull();
	});
});

describe('InputFile previews', () => {
	it('previews a video with a muted poster frame', async () => {
		render(InputFile, { label: 'Clips', multiple: true });

		await page.getByLabelText('Clips').upload(new File(['x'], 'clip.mp4', { type: 'video/mp4' }));

		await expect
			.poll(() => document.querySelector('.file video')?.getAttribute('src'))
			.toMatch(/^blob:.*#t=0\.1$/);
		expect(document.querySelector('.file video')?.getAttribute('aria-hidden')).toBe('true');
	});

	it('shows a note icon for audio', async () => {
		render(InputFile, { label: 'Sounds', multiple: true });

		await page.getByLabelText('Sounds').upload(new File(['x'], 'song.mp3', { type: 'audio/mpeg' }));

		await expect.element(page.getByText('song.mp3')).toBeVisible();
		expect(document.querySelector('.file .ext svg')).not.toBeNull();
	});

	it('keeps an empty tile while an image preview loads, then shows it', async () => {
		render(InputFile, { label: 'Photos', multiple: true });

		await page.getByLabelText('Photos').upload(pixel());

		await expect.poll(() => document.querySelector('.file img')).not.toBeNull();
		expect(document.querySelector('.file .ext')).toBeNull();
	});

	it('discards a preview that finishes loading after its file was removed', async () => {
		let finish: (reason?: unknown) => void = () => {};
		const slow = new Promise<ImageBitmap>((_, reject) => (finish = reject));
		const resize = vi.spyOn(window, 'createImageBitmap').mockReturnValue(slow);
		const revoke = vi.spyOn(URL, 'revokeObjectURL');
		render(InputFile, { label: 'Photos', multiple: true });
		await page.getByLabelText('Photos').upload(pixel());
		await expect.poll(() => resize.mock.calls.length).toBe(1);

		await page.getByRole('button', { name: 'Remove dot.png' }).click();
		finish(new Error('too late'));

		await expect.poll(() => revoke.mock.calls.length).toBe(1);
		expect(document.querySelector('.file img')).toBeNull();
		resize.mockRestore();
		revoke.mockRestore();
	});

	it('releases the preview when the file is removed', async () => {
		render(InputFile, { label: 'Photos', multiple: true });
		await page.getByLabelText('Photos').upload(pixel());
		await expect.poll(() => document.querySelector('.file img')).not.toBeNull();

		await page.getByRole('button', { name: 'Remove dot.png' }).click();

		expect(document.querySelector('.file img')).toBeNull();
	});
});
