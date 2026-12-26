import { demo } from '#lib/testing/story/demo';
import { expect, within } from 'storybook/test';
import InputFile from '#lib/primitives/form/input-file/InputFile.svelte';
import preview from '../../../../.storybook/preview';
import InputFileDisabled from '#lib/primitives/form/input-file/stories/InputFileDisabled.svelte';
import InputFileDisabledSource from '#lib/primitives/form/input-file/stories/InputFileDisabled.svelte?raw';

const sample = [new File(['hello'], 'notes.txt', { type: 'text/plain' })];

const meta = preview.meta({
	title: 'Primitives/Form/InputFile',
	component: InputFile,
	args: { id: 'resume', label: 'Resume' },
	argTypes: {
		variant: { control: 'inline-radio', options: ['dropzone', 'compact'] },
		multiple: { control: 'boolean' },
		maxSize: { control: 'number' },
		maxFiles: { control: 'number' },
		disabled: { control: 'boolean' }
	}
});

export const Default = meta.story();

Default.test('interaction', async ({ canvasElement }) => {
	const input = within(canvasElement).getByLabelText('Resume');
	await expect(input).toHaveAttribute('type', 'file');
	await expect(input).toBeEnabled();
});

export const Multiple = meta.story({ args: { label: 'Attachments', multiple: true, maxFiles: 5 } });

export const ImagesOnly = meta.story({
	name: 'Images only',
	args: {
		label: 'Photos',
		accept: 'image/*',
		multiple: true,
		maxSize: 5 * 1024 * 1024,
		messages: { prompt: 'Drop photos here or click to browse' }
	}
});

export const SingleFile = meta.story({
	name: 'Single file',
	args: { label: 'Resume', files: sample }
});

export const WithFiles = meta.story({
	name: 'With files',
	args: { multiple: true, files: sample }
});

export const Compact = meta.story({ args: { variant: 'compact', accept: 'image/*' } });

export const CompactWithFile = meta.story({
	name: 'Compact with file',
	args: { variant: 'compact', files: sample }
});

export const UploadStatus = meta.story({
	name: 'Upload status',
	args: {
		multiple: true,
		label: 'Attachments',
		files: [
			new File(['hello'], 'uploading.txt', { type: 'text/plain' }),
			new File(['hello'], 'done.txt', { type: 'text/plain' }),
			new File(['hello'], 'failed.txt', { type: 'text/plain' })
		],
		status: (file: File) =>
			file.name === 'uploading.txt'
				? { progress: 60 }
				: file.name === 'done.txt'
					? { progress: 100, done: true }
					: { error: 'Upload failed' }
	}
});

export const Translated = meta.story({
	args: {
		label: 'Photos',
		accept: 'image/*',
		maxSize: 5 * 1024 * 1024,
		messages: {
			prompt: 'Déposez vos photos ici',
			accepted: (accept: string) => `Types acceptés : ${accept}`,
			maxSize: (size: string) => `Maximum ${size}`,
			rejectedType: (name: string) => `${name} : type de fichier refusé.`
		}
	}
});

export const Required = meta.story({ args: { required: true } });

export const Disabled = meta.story({
	...demo(InputFileDisabled, InputFileDisabledSource),
	args: { disabled: true, files: sample }
});

Disabled.test('interaction', async ({ canvasElement }) => {
	const canvas = within(canvasElement);
	await expect(canvas.getByLabelText('Resume')).toBeDisabled();
	await expect(canvas.getByLabelText('Resume compact')).toBeDisabled();
});

export const Invalid = meta.story({
	...demo(InputFileDisabled, InputFileDisabledSource),
	args: { 'aria-invalid': true, required: true }
});

Invalid.test('interaction', async ({ canvasElement }) => {
	const canvas = within(canvasElement);
	const inputs = canvas.getAllByLabelText(/Resume/);
	await expect(inputs).toHaveLength(2);
	for (const input of inputs) await expect(input).toBeInvalid();
});
