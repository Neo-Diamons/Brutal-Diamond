import { page } from 'vitest/browser';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';

import '../../../styles/index.css';
import Field from './FieldHarness.test.svelte';
import ControlField from './ControlHarness.test.svelte';
import TextareaField from './TextareaFieldHarness.test.svelte';

describe('Field', () => {
	it('labels the control', async () => {
		render(Field, { label: 'Email' });
		await expect.element(page.getByRole('textbox', { name: 'Email' })).toBeInTheDocument();
	});

	it('uses the given control id', async () => {
		render(Field, { label: 'Email', controlId: 'email' });
		await expect.element(page.getByRole('textbox')).toHaveAttribute('id', 'email');
	});

	it('describes the control with the description', async () => {
		render(Field, {
			label: 'Email',
			placeholder: 'you@example.com',
			description: 'We never share it.'
		});
		await expect
			.element(page.getByRole('textbox', { name: 'Email' }))
			.toHaveAccessibleDescription('We never share it.');
	});

	it('marks the control invalid and describes it with the error', async () => {
		render(Field, {
			label: 'Email',
			description: 'Hint.',
			error: 'Enter a valid email.'
		});
		const input = page.getByRole('textbox', { name: 'Email' });
		await expect.element(input).toBeInvalid();
		await expect.element(input).toHaveAccessibleDescription('Enter a valid email.');
	});

	it('announces the error', async () => {
		render(Field, { label: 'Email', error: 'Enter a valid email.' });
		await expect.element(page.getByRole('alert')).toHaveTextContent('Enter a valid email.');
	});

	it('replaces the description with the error by default', async () => {
		render(Field, { label: 'Email', description: 'Hint.', error: 'Required.' });
		await expect.element(page.getByText('Hint.')).not.toBeInTheDocument();
	});

	it('keeps the description next to the error when asked', async () => {
		render(Field, {
			label: 'Email',
			description: 'Hint.',
			error: 'Required.',
			keepDescription: true
		});
		await expect.element(page.getByText('Hint.')).toBeVisible();
		await expect
			.element(page.getByRole('textbox', { name: 'Email' }))
			.toHaveAccessibleDescription('Required. Hint.');
	});

	it('is valid and undescribed without description or error', async () => {
		render(Field, { label: 'Email' });
		const input = page.getByRole('textbox', { name: 'Email' });
		await expect.element(input).not.toHaveAttribute('aria-invalid');
		await expect.element(input).not.toHaveAttribute('aria-describedby');
	});

	it('marks the control as required', async () => {
		render(Field, { label: 'Email', required: true });
		await expect.element(page.getByRole('textbox')).toBeRequired();
	});

	it('labels a textarea', async () => {
		render(TextareaField, { label: 'Notes', description: 'Hint.', error: 'Required.' });
		const textarea = page.getByRole('textbox', { name: 'Notes' });
		await expect.element(textarea).toBeInvalid();
		await expect.element(textarea).toHaveAccessibleDescription('Required.');
	});

	it('keeps its height when an error replaces the reserved line', async () => {
		const screen = await render(Field, { label: 'Email', reserve: true });
		const field = document.querySelector('.field') as HTMLElement;
		const before = field.getBoundingClientRect().height;

		await screen.rerender({ label: 'Email', reserve: true, error: 'Enter a valid email.' });

		expect(field.getBoundingClientRect().height).toBe(before);
	});

	it('grows when an error appears without a reserved line', async () => {
		const screen = await render(Field, { label: 'Email' });
		const field = document.querySelector('.field') as HTMLElement;
		const before = field.getBoundingClientRect().height;

		await screen.rerender({ label: 'Email', error: 'Enter a valid email.' });

		expect(field.getBoundingClientRect().height).toBeGreaterThan(before);
	});

	it('truncates a long error on one line when a line is reserved', async () => {
		const screen = await render(Field, { label: 'Email', reserve: true, error: 'Short.' });
		const error = page.getByRole('alert').element() as HTMLElement;
		const oneLine = error.getBoundingClientRect().height;

		await screen.rerender({
			label: 'Email',
			reserve: true,
			error: 'Enter a valid email. '.repeat(40)
		});

		expect(error.scrollWidth).toBeGreaterThan(error.clientWidth);
		expect(error.getBoundingClientRect().height).toBe(oneLine);
	});

	it('keeps its height when an error replaces a description with a reserved line', async () => {
		const screen = await render(Field, { label: 'Email', description: 'Hint.', reserve: true });
		const field = document.querySelector('.field') as HTMLElement;
		const before = field.getBoundingClientRect().height;

		await screen.rerender({
			label: 'Email',
			description: 'Hint.',
			reserve: true,
			error: 'Required.'
		});

		expect(field.getBoundingClientRect().height).toBe(before);
	});

	it('keeps its height when an error joins a kept description with a reserved line', async () => {
		const screen = await render(Field, {
			label: 'Email',
			description: 'Hint.',
			keepDescription: true,
			reserve: true
		});
		const field = document.querySelector('.field') as HTMLElement;
		const before = field.getBoundingClientRect().height;

		await screen.rerender({
			label: 'Email',
			description: 'Hint.',
			keepDescription: true,
			reserve: true,
			error: 'Required.'
		});

		expect(field.getBoundingClientRect().height).toBe(before);
	});

	it('gives the full error as a title only when a line is reserved', async () => {
		const screen = await render(Field, { label: 'Email', reserve: true, error: 'Required.' });
		await expect.element(page.getByRole('alert')).toHaveAttribute('title', 'Required.');

		await screen.rerender({ label: 'Email', reserve: false, error: 'Required.' });
		await expect.element(page.getByRole('alert')).not.toHaveAttribute('title');
	});

	it('wires a checkbox', async () => {
		render(ControlField, {
			kind: 'checkbox',
			label: 'Terms',
			description: 'Hint.',
			error: 'Required.',
			required: true
		});
		const box = page.getByRole('checkbox', { name: /Terms/ });
		await expect.element(box).toBeInvalid();
		await expect.element(box).toBeRequired();
		await expect.element(box).toHaveAccessibleDescription('Required.');
	});

	it('wires a select', async () => {
		render(ControlField, { kind: 'select', label: 'Column', error: 'Required.', required: true });
		const select = page.getByRole('combobox', { name: /Column/ });
		await expect.element(select).toBeInvalid();
		await expect.element(select).toHaveAccessibleDescription('Required.');
	});

	it.each(['custom-select', 'combobox'] as const)(
		'wires a %s through its root id and its trigger attributes',
		async (kind) => {
			render(ControlField, { kind, label: 'Column', error: 'Required.', required: true });
			const control = page.getByRole('combobox', { name: /Column/ });
			await expect.element(control).toBeInvalid();
			await expect.element(control).toHaveAccessibleDescription('Required.');
		}
	);
});
