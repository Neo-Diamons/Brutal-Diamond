<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { expect, userEvent, within } from 'storybook/test';

	import MagnifyingGlassIcon from 'phosphor-svelte/lib/MagnifyingGlassIcon';

	import Input from './Input.svelte';

	const { Story } = defineMeta({
		title: 'Primitives/Form/Input',
		component: Input,
		args: { id: 'url', label: 'Target URL', placeholder: 'https://svelte.dev' }
	});
</script>

<Story
	name="Default"
	play={async ({ canvasElement }) => {
		const input = within(canvasElement).getByLabelText('Target URL');
		await userEvent.type(input, 'https://svelte.dev');
		await expect(input).toHaveValue('https://svelte.dev');
	}}
/>

<Story
	name="With icon"
	args={{ id: 'search', label: 'Search', placeholder: 'Search projects', type: 'search' }}
	play={async ({ canvasElement }) => {
		const input = within(canvasElement).getByLabelText('Search');
		await userEvent.type(input, 'checkout');
		await expect(input).toHaveValue('checkout');
	}}
>
	{#snippet template(args)}
		<Input {...args}>
			{#snippet icon()}
				<MagnifyingGlassIcon weight="bold" />
			{/snippet}
		</Input>
	{/snippet}
</Story>

<Story
	name="Without label"
	args={{ label: undefined, 'aria-label': 'Target URL' }}
	play={async ({ canvasElement }) => {
		const input = within(canvasElement).getByPlaceholderText('https://svelte.dev');
		await userEvent.type(input, 'https://svelte.dev');
		await expect(input).toHaveValue('https://svelte.dev');
	}}
/>

<Story name="Required" args={{ required: true }} />

<Story name="Disabled" args={{ disabled: true, value: 'Locked' }} />

<Story
	name="Invalid"
	args={{ 'aria-invalid': 'true' }}
	play={async ({ canvasElement }) => {
		await expect(within(canvasElement).getByRole('textbox')).toBeInvalid();
	}}
/>

<Story
	name="Password"
	args={{ id: 'token', label: 'Token', type: 'password', revealable: true, value: 'secret' }}
	play={async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const input = canvas.getByLabelText('Token');
		await expect(input).toHaveAttribute('type', 'password');
		await userEvent.click(canvas.getByRole('button', { name: 'Show password' }));
		await expect(input).toHaveAttribute('type', 'text');
	}}
/>
