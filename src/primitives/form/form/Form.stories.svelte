<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { expect, fn, userEvent, within } from 'storybook/test';

	import Button from '#lib/primitives/button/Button.svelte';
	import Field from '#lib/primitives/form/field/Field.svelte';
	import Input from '#lib/primitives/form/input/Input.svelte';
	import Textarea from '#lib/primitives/form/textarea/Textarea.svelte';
	import Form from './Form.svelte';

	const { Story } = defineMeta({
		title: 'Primitives/Form/Form',
		component: Form
	});
</script>

<script lang="ts">
	import type { FormProps } from './Form.svelte';

	let submitted = $state(false);
	let name = $state('');
	let email = $state('');
	let message = $state('');

	const nameError = $derived(submitted && !name.trim() ? 'Tell us your name.' : undefined);
	const emailError = $derived(
		submitted && !email.includes('@') ? 'Enter a valid email.' : undefined
	);
	const messageError = $derived(
		submitted && message.trim().length < 10 ? 'Write at least 10 characters.' : undefined
	);
</script>

{#snippet contact(onsubmit: FormProps['onsubmit'], reserve: boolean)}
	<div class="frame">
		<Form
			aria-label="Contact"
			bind:submitted
			novalidate
			onsubmit={(event) => {
				event.preventDefault();
				if (!nameError && !emailError && !messageError) onsubmit?.(event);
			}}
		>
			<div class="row">
				<Field label="Name" description="As on your invoice." error={nameError} {reserve} required>
					{#snippet children(control)}
						<Input placeholder="Ada Lovelace" bind:value={name} {...control} />
					{/snippet}
				</Field>
				<Field label="Email" error={emailError} {reserve} required>
					{#snippet children(control)}
						<Input type="email" placeholder="you@example.com" bind:value={email} {...control} />
					{/snippet}
				</Field>
			</div>
			<Field label="Message" error={messageError} {reserve} required>
				{#snippet children(control)}
					<Textarea placeholder="How can we help?" rows={4} bind:value={message} {...control} />
				{/snippet}
			</Field>
			<div class="actions">
				<Button type="submit">Send message</Button>
			</div>
		</Form>
	</div>
{/snippet}

<Story
	name="Default"
	args={{ onsubmit: fn() }}
	play={async ({ canvasElement, args }) => {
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
		await expect(messageInput).toHaveAccessibleDescription('Write at least 10 characters.');
		await expect(args.onsubmit).not.toHaveBeenCalled();

		await userEvent.type(nameInput, 'Ada Lovelace');
		await userEvent.type(emailInput, '@example.com');
		await userEvent.type(messageInput, 'Hello, I would like a quote.');
		await userEvent.click(submit);
		await expect(args.onsubmit).toHaveBeenCalledOnce();
	}}
>
	{#snippet template({ onsubmit })}
		{@render contact(onsubmit, false)}
	{/snippet}
</Story>

<Story
	name="Reserved error space"
	args={{ onsubmit: fn() }}
	play={async ({ canvasElement }) => {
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
	}}
>
	{#snippet template({ onsubmit })}
		{@render contact(onsubmit, true)}
	{/snippet}
</Story>

<style>
	.frame {
		width: min(100vw - 2rem, 40rem);
	}

	.row {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr));
		gap: var(--form-gap);
	}

	.actions {
		width: fit-content;
		margin-inline-start: auto;
	}
</style>
