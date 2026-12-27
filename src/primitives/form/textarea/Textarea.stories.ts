import { demo } from '#lib/testing/story/demo';
import { expect, userEvent, within } from 'storybook/test';
import Textarea from '#lib/primitives/form/textarea/Textarea.svelte';
import preview from '../../../../.storybook/preview';
import TextareaShowcase from '#lib/primitives/form/textarea/stories/TextareaShowcase.svelte';
import TextareaShowcaseSource from '#lib/primitives/form/textarea/stories/TextareaShowcase.svelte?raw';
import TextareaStates from '#lib/primitives/form/textarea/stories/TextareaStates.svelte';
import TextareaStatesSource from '#lib/primitives/form/textarea/stories/TextareaStates.svelte?raw';

const meta = preview.meta({
	title: 'Primitives/Form/Textarea',
	component: Textarea,
	args: { label: 'Targets', rows: 5, placeholder: 'One URL per line' },
	argTypes: {
		placeholder: { description: 'Hint shown while the field is empty.' },
		value: { description: 'Text of the field. Bindable.' }
	}
});

export const Showcase = meta.story({
	...demo(TextareaShowcase, TextareaShowcaseSource, { controls: { disable: true } })
});

export const Usage = meta.story();

Usage.test('interaction', async ({ canvasElement }) => {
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

export const States = meta.story({ ...demo(TextareaStates, TextareaStatesSource) });

States.test('interaction', async ({ canvasElement }) => {
	const canvas = within(canvasElement);
	await expect(canvas.getByLabelText(/Required/)).toBeRequired();
	await expect(canvas.getByRole('textbox', { name: 'Invalid' })).toBeInvalid();
	await expect(canvas.getByRole('textbox', { name: 'Disabled' })).toBeDisabled();
});
