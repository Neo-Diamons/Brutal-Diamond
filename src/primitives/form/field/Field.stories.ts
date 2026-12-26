import { demo } from '#lib/testing/story/demo';
import { expect, userEvent, within } from 'storybook/test';
import Field from '#lib/primitives/form/field/Field.svelte';
import preview from '../../../../.storybook/preview';
import FieldWithoutLabel from '#lib/primitives/form/field/stories/FieldWithoutLabel.svelte';
import FieldWithoutLabelSource from '#lib/primitives/form/field/stories/FieldWithoutLabel.svelte?raw';
import FieldLiveValidation from '#lib/primitives/form/field/stories/FieldLiveValidation.svelte';
import FieldLiveValidationSource from '#lib/primitives/form/field/stories/FieldLiveValidation.svelte?raw';
import FieldDefault from '#lib/primitives/form/field/stories/FieldDefault.svelte';
import FieldDefaultSource from '#lib/primitives/form/field/stories/FieldDefault.svelte?raw';

const meta = preview.meta({
	title: 'Primitives/Form/Field',
	component: Field,
	args: { label: 'Email' }
});

export const Default = meta.story({ ...demo(FieldDefault, FieldDefaultSource) });

Default.test('interaction', async ({ canvasElement }) => {
	await expect(within(canvasElement).getByRole('textbox', { name: 'Email' })).toBeVisible();
});

export const WithoutLabel = meta.story({
	name: 'Without label',
	...demo(FieldWithoutLabel, FieldWithoutLabelSource),
	args: { label: undefined, description: 'We never share it.' }
});

WithoutLabel.test('interaction', async ({ canvasElement }) => {
	const input = within(canvasElement).getByRole('textbox', { name: 'Email address' });
	await expect(input).toHaveAccessibleDescription('We never share it.');
});

export const WithDescription = meta.story({
	name: 'With description',
	...demo(FieldDefault, FieldDefaultSource),
	args: { description: 'We never share it.' }
});

WithDescription.test('interaction', async ({ canvasElement }) => {
	const input = within(canvasElement).getByRole('textbox', { name: 'Email' });
	await expect(input).toHaveAccessibleDescription('We never share it.');
});

export const WithError = meta.story({
	name: 'With error',
	...demo(FieldDefault, FieldDefaultSource),
	args: { error: 'Enter a valid email.', required: true }
});

WithError.test('interaction', async ({ canvasElement }) => {
	const input = within(canvasElement).getByRole('textbox', { name: 'Email' });
	await expect(input).toBeInvalid();
});

export const KeepDescription = meta.story({
	name: 'Keep description',
	...demo(FieldDefault, FieldDefaultSource),
	args: {
		description: 'We never share it.',
		keepDescription: true,
		error: 'Enter a valid email.'
	}
});

KeepDescription.test('interaction', async ({ canvasElement }) => {
	const input = within(canvasElement).getByRole('textbox', { name: 'Email' });
	await expect(input).toHaveAccessibleDescription('Enter a valid email. We never share it.');
});

export const LiveValidation = meta.story({
	name: 'Live validation',
	...demo(FieldLiveValidation, FieldLiveValidationSource),
	args: { description: 'We never share it.' }
});

LiveValidation.test('interaction', async ({ canvasElement }) => {
	const input = within(canvasElement).getByRole('textbox', { name: 'Email' });
	await expect(input).not.toHaveAttribute('aria-invalid');

	await userEvent.type(input, 'nope');
	await expect(input).toHaveAccessibleDescription('Enter a valid email.');
	await expect(input).toHaveAttribute('aria-invalid', 'true');

	await userEvent.type(input, '@example.com');
	await expect(input).not.toHaveAttribute('aria-invalid');
	await expect(input).toHaveAccessibleDescription('We never share it.');
});

export const ReservedSpace = meta.story({
	name: 'Reserved space',
	...demo(FieldLiveValidation, FieldLiveValidationSource),
	args: { description: undefined, reserve: true, required: true }
});

ReservedSpace.test('interaction', async ({ canvasElement }) => {
	const input = within(canvasElement).getByRole('textbox', { name: 'Email' });
	const field = input.closest('.field') as HTMLElement;
	const before = field.getBoundingClientRect().height;

	await userEvent.type(input, 'nope');
	await expect(input).toHaveAccessibleDescription('Enter a valid email.');

	await expect(field.getBoundingClientRect().height).toBe(before);
});
