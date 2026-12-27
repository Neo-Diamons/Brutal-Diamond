import { demo } from '#lib/testing/story/demo';
import { expect, userEvent, within } from 'storybook/test';
import Field from '#lib/primitives/form/field/Field.svelte';
import preview from '../../../../.storybook/preview';
import FieldWithoutLabel from '#lib/primitives/form/field/stories/FieldWithoutLabel.svelte';
import FieldWithoutLabelSource from '#lib/primitives/form/field/stories/FieldWithoutLabel.svelte?raw';
import FieldLiveValidation from '#lib/primitives/form/field/stories/FieldLiveValidation.svelte';
import FieldLiveValidationSource from '#lib/primitives/form/field/stories/FieldLiveValidation.svelte?raw';
import FieldUsage from '#lib/primitives/form/field/stories/FieldUsage.svelte';
import FieldUsageSource from '#lib/primitives/form/field/stories/FieldUsage.svelte?raw';
import FieldShowcase from '#lib/primitives/form/field/stories/FieldShowcase.svelte';
import FieldShowcaseSource from '#lib/primitives/form/field/stories/FieldShowcase.svelte?raw';
import FieldStates from '#lib/primitives/form/field/stories/FieldStates.svelte';
import FieldStatesSource from '#lib/primitives/form/field/stories/FieldStates.svelte?raw';

const meta = preview.meta({
	title: 'Primitives/Form/Field',
	component: Field,
	args: { label: 'Email' }
});

export const Showcase = meta.story({
	...demo(FieldShowcase, FieldShowcaseSource, { controls: { disable: true } })
});

export const Usage = meta.story({ ...demo(FieldUsage, FieldUsageSource) });

Usage.test('interaction', async ({ canvasElement }) => {
	await expect(within(canvasElement).getByRole('textbox', { name: 'Email' })).toBeVisible();
});

export const States = meta.story({
	name: 'Description and error',
	...demo(FieldStates, FieldStatesSource)
});

States.test('interaction', async ({ canvasElement }) => {
	const canvas = within(canvasElement);
	await expect(canvas.getByRole('textbox', { name: 'Described' })).toHaveAccessibleDescription(
		'We never share it.'
	);
	await expect(canvas.getByRole('textbox', { name: /Failed/ })).toBeInvalid();
	await expect(canvas.getByRole('textbox', { name: 'Both' })).toHaveAccessibleDescription(
		'Enter a valid email. We never share it.'
	);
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
