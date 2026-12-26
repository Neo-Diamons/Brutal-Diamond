import { demo } from '#lib/testing/story/demo';
import { expect, userEvent, within } from 'storybook/test';
import Input from '#lib/primitives/form/input/Input.svelte';
import preview from '../../../../.storybook/preview';
import InputWithIcon from '#lib/primitives/form/input/stories/InputWithIcon.svelte';
import InputWithIconSource from '#lib/primitives/form/input/stories/InputWithIcon.svelte?raw';

const meta = preview.meta({
	title: 'Primitives/Form/Input',
	component: Input,
	args: { id: 'url', label: 'Target URL', placeholder: 'https://svelte.dev' }
});

export const Default = meta.story();

Default.test('interaction', async ({ canvasElement }) => {
	const input = within(canvasElement).getByLabelText('Target URL');
	await userEvent.type(input, 'https://svelte.dev');
	await expect(input).toHaveValue('https://svelte.dev');
});

export const WithIcon = meta.story({
	name: 'With icon',
	...demo(InputWithIcon, InputWithIconSource),
	args: { id: 'search', label: 'Search', placeholder: 'Search projects', type: 'search' }
});

WithIcon.test('interaction', async ({ canvasElement }) => {
	const input = within(canvasElement).getByLabelText('Search');
	await userEvent.type(input, 'checkout');
	await expect(input).toHaveValue('checkout');
});

export const WithoutLabel = meta.story({
	name: 'Without label',
	args: { label: undefined, 'aria-label': 'Target URL' }
});

WithoutLabel.test('interaction', async ({ canvasElement }) => {
	const input = within(canvasElement).getByPlaceholderText('https://svelte.dev');
	await userEvent.type(input, 'https://svelte.dev');
	await expect(input).toHaveValue('https://svelte.dev');
});

export const Required = meta.story({ args: { required: true } });

export const Disabled = meta.story({ args: { disabled: true, value: 'Locked' } });

export const Invalid = meta.story({ args: { 'aria-invalid': 'true' } });

Invalid.test('interaction', async ({ canvasElement }) => {
	await expect(within(canvasElement).getByRole('textbox')).toBeInvalid();
});

export const Password = meta.story({
	args: { id: 'token', label: 'Token', type: 'password', revealable: true, value: 'secret' }
});

Password.test('interaction', async ({ canvasElement }) => {
	const canvas = within(canvasElement);
	const input = canvas.getByLabelText('Token');
	await expect(input).toHaveAttribute('type', 'password');
	await userEvent.click(canvas.getByRole('button', { name: 'Show password' }));
	await expect(input).toHaveAttribute('type', 'text');
});
