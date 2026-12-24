<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { expect, userEvent, within } from 'storybook/test';

	import Input from '#lib/primitives/form/input/Input.svelte';
	import Field from './Field.svelte';

	const { Story } = defineMeta({
		title: 'Primitives/Form/Field',
		component: Field,
		args: { label: 'Email' }
	});
</script>

<script lang="ts">
	let email = $state('');
	const emailError = $derived(email && !email.includes('@') ? 'Enter a valid email.' : undefined);
</script>

{#snippet control(props: Record<string, unknown>)}
	<Input type="email" placeholder="you@example.com" {...props} />
{/snippet}

<Story
	name="Default"
	args={{ children: control }}
	play={async ({ canvasElement }) => {
		await expect(within(canvasElement).getByRole('textbox', { name: 'Email' })).toBeVisible();
	}}
/>

<Story
	name="Without label"
	args={{ label: undefined, description: 'We never share it.' }}
	play={async ({ canvasElement }) => {
		const input = within(canvasElement).getByRole('textbox', { name: 'Email address' });
		await expect(input).toHaveAccessibleDescription('We never share it.');
	}}
>
	{#snippet template(args)}
		<Field {...args}>
			{#snippet children(control)}
				<Input type="email" placeholder="you@example.com" aria-label="Email address" {...control} />
			{/snippet}
		</Field>
	{/snippet}
</Story>

<Story
	name="With description"
	args={{ description: 'We never share it.', children: control }}
	play={async ({ canvasElement }) => {
		const input = within(canvasElement).getByRole('textbox', { name: 'Email' });
		await expect(input).toHaveAccessibleDescription('We never share it.');
	}}
/>

<Story
	name="With error"
	args={{ error: 'Enter a valid email.', required: true, children: control }}
	play={async ({ canvasElement }) => {
		const input = within(canvasElement).getByRole('textbox', { name: 'Email' });
		await expect(input).toBeInvalid();
	}}
/>

<Story
	name="Keep description"
	args={{
		description: 'We never share it.',
		keepDescription: true,
		error: 'Enter a valid email.',
		children: control
	}}
	play={async ({ canvasElement }) => {
		const input = within(canvasElement).getByRole('textbox', { name: 'Email' });
		await expect(input).toHaveAccessibleDescription('Enter a valid email. We never share it.');
	}}
/>

<Story
	name="Live validation"
	args={{ description: 'We never share it.' }}
	play={async ({ canvasElement }) => {
		const input = within(canvasElement).getByRole('textbox', { name: 'Email' });
		await expect(input).not.toHaveAttribute('aria-invalid');

		await userEvent.type(input, 'nope');
		await expect(input).toHaveAccessibleDescription('Enter a valid email.');
		await expect(input).toHaveAttribute('aria-invalid', 'true');

		await userEvent.type(input, '@example.com');
		await expect(input).not.toHaveAttribute('aria-invalid');
		await expect(input).toHaveAccessibleDescription('We never share it.');
	}}
>
	{#snippet template(args)}
		<Field {...args} error={emailError}>
			{#snippet children(control)}
				<Input type="text" placeholder="you@example.com" bind:value={email} {...control} />
			{/snippet}
		</Field>
	{/snippet}
</Story>

<Story
	name="Reserved space"
	args={{ description: undefined, reserve: true, required: true }}
	play={async ({ canvasElement }) => {
		const input = within(canvasElement).getByRole('textbox', { name: 'Email' });
		const field = input.closest('.field') as HTMLElement;
		const before = field.getBoundingClientRect().height;

		await userEvent.type(input, 'nope');
		await expect(input).toHaveAccessibleDescription('Enter a valid email.');

		await expect(field.getBoundingClientRect().height).toBe(before);
	}}
>
	{#snippet template(args)}
		<Field {...args} error={emailError}>
			{#snippet children(control)}
				<Input type="text" placeholder="you@example.com" bind:value={email} {...control} />
			{/snippet}
		</Field>
	{/snippet}
</Story>
