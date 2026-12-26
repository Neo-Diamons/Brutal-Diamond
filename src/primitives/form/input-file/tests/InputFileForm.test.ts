import { page } from 'vitest/browser';
import { mount, tick, unmount } from 'svelte';
import { afterEach, describe, expect, it } from 'vitest';
import '#lib/styles/index.css';
import InputFile from '#lib/primitives/form/input-file/InputFile.svelte';
import { text } from './helpers';

describe('InputFile in a form', () => {
	let form: HTMLFormElement;
	let field: ReturnType<typeof mount> | undefined;

	const mountInForm = async (props: Record<string, unknown>) => {
		form = document.createElement('form');
		document.body.append(form);
		field = mount(InputFile, { target: form, props });
		await tick();
	};

	afterEach(() => {
		if (field) void unmount(field);
		field = undefined;
		form?.remove();
	});

	it('submits the chosen files under the input name', async () => {
		await mountInForm({ label: 'Docs', name: 'docs', multiple: true });
		const input = page.getByLabelText('Docs');

		await input.upload([text('a.txt'), text('b.txt')]);
		await input.upload(text('c.txt'));
		await tick();

		const names = new FormData(form).getAll('docs').map((file) => (file as File).name);
		expect(names).toEqual(['a.txt', 'b.txt', 'c.txt']);
	});

	it('does not submit a removed or refused file', async () => {
		await mountInForm({ label: 'Docs', name: 'docs', multiple: true, accept: '.txt' });
		const input = page.getByLabelText('Docs');
		await input.upload([text('a.txt'), new File(['x'], 'b.png', { type: 'image/png' })]);

		await page.getByRole('button', { name: 'Remove a.txt' }).click();
		await tick();

		const names = new FormData(form).getAll('docs').map((file) => (file as File).name);
		expect(names.filter(Boolean)).toEqual([]);
	});

	it('lets a removed file be chosen again', async () => {
		await mountInForm({ label: 'Docs', multiple: true });
		const input = page.getByLabelText('Docs');
		const file = text('a.txt');

		await input.upload(file);
		await page.getByRole('button', { name: 'Remove a.txt' }).click();
		await input.upload(file);

		await expect.element(page.getByText('a.txt')).toBeVisible();
	});

	it('empties the list when the form is reset', async () => {
		await mountInForm({ label: 'Docs', multiple: true });
		await page.getByLabelText('Docs').upload(text('a.txt'));
		await expect.element(page.getByText('a.txt')).toBeVisible();

		form.reset();

		await expect.poll(() => page.getByRole('listitem').query()).toBeNull();
	});
});
