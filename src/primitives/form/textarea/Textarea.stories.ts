import { expect, userEvent, within } from 'storybook/test';
import Textarea from '#lib/primitives/form/textarea/Textarea.svelte';
import preview from '../../../../.storybook/preview';

const meta = preview.meta({
	title: 'Primitives/Form/Textarea',
	component: Textarea,
	args: { label: 'Targets', rows: 5, placeholder: 'One URL per line' }
});

export const Default = meta.story();

Default.test('interaction', async ({ canvasElement }) => {
	const area = within(canvasElement).getByPlaceholderText('One URL per line');
	await userEvent.type(area, 'a{enter}b');
	await expect(area).toHaveValue('a\nb');
});

export const WithoutLabel = meta.story({
	name: 'Without label',
	args: { label: undefined, 'aria-label': 'Targets' }
});

WithoutLabel.test('interaction', async ({ canvasElement }) => {
	const area = within(canvasElement).getByPlaceholderText('One URL per line');
	await userEvent.type(area, 'a{enter}b');
	await expect(area).toHaveValue('a\nb');
});

export const Required = meta.story({ args: { required: true } });

Required.test('interaction', async ({ canvasElement }) => {
	await expect(within(canvasElement).getByLabelText(/Targets/)).toBeRequired();
});

export const Disabled = meta.story({ args: { disabled: true } });

export const Invalid = meta.story({ args: { 'aria-invalid': 'true' } });

Invalid.test('interaction', async ({ canvasElement }) => {
	await expect(within(canvasElement).getByRole('textbox')).toBeInvalid();
});
