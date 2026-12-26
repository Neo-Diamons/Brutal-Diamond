import { page } from 'vitest/browser';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { mount } from 'svelte';

import { Select } from '#lib/primitives/form/select';

const options = [
	{ value: 'todo', label: 'To do' },
	{ value: 'doing', label: 'Doing' },
	{ value: 'off', label: 'Off', disabled: true }
];

describe('Select', () => {
	it('names the missing root when a part is mounted alone', () => {
		expect(() => mount(Select.Item, { target: document.body, props: { value: 'a' } })).toThrow(
			'Select.Item must be used inside Select.Root'
		);
	});

	it('labels the select without an id', async () => {
		render(Select.Root, { label: 'Column', options });
		await expect.element(page.getByLabelText(/Column/)).toBeInTheDocument();
	});

	it('lists every option and starts on the first', async () => {
		render(Select.Root, { id: 'col', label: 'Column', options });

		const select = page.getByLabelText(/Column/);
		await expect.element(select).toHaveValue('todo');
		await expect.element(select.getByRole('option')).toHaveLength(3);
	});

	it('changes value when another option is picked', async () => {
		render(Select.Root, { id: 'col', label: 'Column', options });
		const select = page.getByLabelText(/Column/);

		await select.selectOptions('doing');

		await expect.element(select).toHaveValue('doing');
	});

	it('follows options that change', async () => {
		const { rerender } = await render(Select.Root, { id: 'col', label: 'Column', options });

		await rerender({ options: [{ value: 'todo', label: 'Backlog', disabled: true }] });

		const option = page.getByRole('option', { name: 'Backlog' });
		await expect.element(option).toHaveValue('todo');
		await expect.element(option).toBeDisabled();
	});

	it('renders an option without a value as empty', async () => {
		await render(Select.Root, {
			label: 'Column',
			options: [{ value: null as unknown as string, label: 'None' }]
		});

		await expect.element(page.getByRole('option', { name: 'None' })).toHaveValue('');
	});

	it('honours an initial value', async () => {
		render(Select.Root, { id: 'col', label: 'Column', options, value: 'doing' });

		await expect.element(page.getByLabelText(/Column/)).toHaveValue('doing');
	});

	it('marks a required select and its label', async () => {
		render(Select.Root, { id: 'col', label: 'Column', options, required: true });

		await expect.element(page.getByLabelText(/Column/)).toBeRequired();
		expect(document.querySelector('label[for="col"] .required')).not.toBeNull();
	});

	it('can be disabled', async () => {
		render(Select.Root, { id: 'col', label: 'Column', options, disabled: true });

		await expect.element(page.getByLabelText(/Column/)).toBeDisabled();
	});

	it('renders grouped options', async () => {
		await render(Select.Root, {
			label: 'Column',
			options: [
				{ label: 'Fruits', options: [{ value: 'apple', label: 'Apple' }] },
				{ value: 'other', label: 'Other' }
			]
		});

		expect(document.querySelector('optgroup')?.label).toBe('Fruits');
		expect(document.querySelector('optgroup option')?.getAttribute('value')).toBe('apple');
	});

	it('updates a grouped option and renders one without a value as empty', async () => {
		const group = (label: string, value: string, disabled = false) => [
			{ label: 'Fruits', options: [{ value, label, disabled }] }
		];
		const { rerender } = await render(Select.Root, {
			label: 'Column',
			options: group('Apple', null as unknown as string)
		});

		await expect.element(page.getByRole('option', { name: 'Apple' })).toHaveValue('');

		await rerender({ options: group('Apple pie', null as unknown as string, true) });

		await expect.element(page.getByRole('option', { name: 'Apple pie' })).toBeDisabled();
	});
});
