import { demo } from '#lib/testing/story/demo';
import { expect, userEvent, within } from 'storybook/test';
import Input from '#lib/primitives/form/input/Input.svelte';
import preview from '../../../../.storybook/preview';
import InputWithIcon from '#lib/primitives/form/input/stories/InputWithIcon.svelte';
import InputWithIconSource from '#lib/primitives/form/input/stories/InputWithIcon.svelte?raw';
import InputShowcase from '#lib/primitives/form/input/stories/InputShowcase.svelte';
import InputShowcaseSource from '#lib/primitives/form/input/stories/InputShowcase.svelte?raw';
import InputStates from '#lib/primitives/form/input/stories/InputStates.svelte';
import InputStatesSource from '#lib/primitives/form/input/stories/InputStates.svelte?raw';

const meta = preview.meta({
	title: 'Primitives/Form/Input',
	component: Input,
	args: { id: 'url', label: 'Target URL', placeholder: 'https://svelte.dev' },
	argTypes: {
		id: { description: 'Id of the field, which ties the label to it. Generated when left out.' },
		placeholder: { description: 'Hint shown while the field is empty.' },
		value: { description: 'Text of the field. Bindable.' }
	}
});

export const Showcase = meta.story({
	...demo(InputShowcase, InputShowcaseSource, { controls: { disable: true } })
});

export const Usage = meta.story();

Usage.test('interaction', async ({ canvasElement }) => {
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

export const WithoutLabel = meta.story({
	name: 'Without label',
	args: { label: undefined, 'aria-label': 'Target URL' }
});

WithoutLabel.test('interaction', async ({ canvasElement }) => {
	const input = within(canvasElement).getByPlaceholderText('https://svelte.dev');
	await userEvent.type(input, 'https://svelte.dev');
	await expect(input).toHaveValue('https://svelte.dev');
});

export const States = meta.story({ ...demo(InputStates, InputStatesSource) });

States.test('interaction', async ({ canvasElement }) => {
	const canvas = within(canvasElement);
	await expect(canvas.getByRole('textbox', { name: 'Invalid' })).toBeInvalid();
	await expect(canvas.getByRole('textbox', { name: 'Disabled' })).toBeDisabled();
});
