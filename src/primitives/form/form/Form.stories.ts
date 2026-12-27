import { demo } from '#lib/testing/story/demo';
import { expect, fn, userEvent, within } from 'storybook/test';
import Form from '#lib/primitives/form/form/Form.svelte';
import preview from '../../../../.storybook/preview';
import FormShowcase from '#lib/primitives/form/form/stories/FormShowcase.svelte';
import FormShowcaseSource from '#lib/primitives/form/form/stories/FormShowcase.svelte?raw';
import FormReservedErrorSpace from '#lib/primitives/form/form/stories/FormReservedErrorSpace.svelte';
import FormReservedErrorSpaceSource from '#lib/primitives/form/form/stories/FormReservedErrorSpace.svelte?raw';
import FormUsage from '#lib/primitives/form/form/stories/FormUsage.svelte';
import FormUsageSource from '#lib/primitives/form/form/stories/FormUsage.svelte?raw';

const meta = preview.meta({
	title: 'Primitives/Form/Form',
	component: Form,
	args: { onsubmit: fn() },
	argTypes: { onsubmit: { description: 'Called when the form is submitted.' } }
});

export const Showcase = meta.story({
	...demo(FormShowcase, FormShowcaseSource, { controls: { disable: true } })
});

export const Usage = meta.story({ ...demo(FormUsage, FormUsageSource) });

export const ReservedErrorSpace = meta.story({
	name: 'Reserved error space',
	...demo(FormReservedErrorSpace, FormReservedErrorSpaceSource)
});

ReservedErrorSpace.test('interaction', async ({ canvasElement }) => {
	const canvas = within(canvasElement);
	const submit = canvas.getByRole('button', { name: 'Send message' });
	const actions = submit.parentElement as HTMLElement;
	const before = actions.getBoundingClientRect().top;

	await userEvent.click(submit);
	await expect(canvas.getByRole('textbox', { name: /Name/ })).toHaveAttribute(
		'aria-invalid',
		'true'
	);

	await expect(actions.getBoundingClientRect().top).toBe(before);
});

export const ShowcaseTest = meta.story({
	...demo(FormShowcase, FormShowcaseSource, { controls: { disable: true } }),
	tags: ['!dev', '!autodocs']
});

ShowcaseTest.test('interaction', async ({ canvasElement, args }) => {
	const canvas = within(canvasElement);
	const nameInput = canvas.getByRole('textbox', { name: /Name/ });
	const emailInput = canvas.getByRole('textbox', { name: /Email/ });
	const messageInput = canvas.getByRole('textbox', { name: /Message/ });
	const submit = canvas.getByRole('button', { name: 'Send message' });

	await userEvent.type(emailInput, 'nope');
	await userEvent.tab();
	await expect(emailInput).not.toHaveAttribute('aria-invalid');

	await userEvent.click(submit);
	await expect(emailInput).toHaveAccessibleDescription('Enter a valid email.');
	await expect(nameInput).toHaveAccessibleDescription('Tell us your name.');
	await expect(messageInput).not.toHaveAttribute('aria-invalid');
	await expect(args.onsubmit).not.toHaveBeenCalled();

	await userEvent.type(messageInput, 'Hi');
	await expect(messageInput).toHaveAccessibleDescription('Write at least 10 characters.');
	await userEvent.clear(messageInput);

	await userEvent.type(nameInput, 'Ada Lovelace');
	await userEvent.type(emailInput, '@example.com');
	await userEvent.type(messageInput, 'Hello, I would like a quote.');
	await userEvent.click(submit);
	await expect(args.onsubmit).toHaveBeenCalledOnce();
});
