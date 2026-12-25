<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';
	import { expect, within } from 'storybook/test';

	import { Button } from '#lib/primitives/button';
	import Spinner from './Spinner.svelte';

	const { Story } = defineMeta({
		title: 'Primitives/Spinner',
		component: Spinner,
		argTypes: {
			size: { control: 'select', options: ['sm', 'md', 'lg'] },
			messages: { control: 'object' }
		}
	});
</script>

<Story
	name="Default"
	play={async ({ canvasElement }) => {
		await expect(within(canvasElement).getByRole('status', { name: 'Loading' })).toBeVisible();
	}}
/>

<Story name="Sizes">
	{#snippet template()}
		<div style="display: flex; align-items: center; gap: 1rem">
			<Spinner size="sm" />
			<Spinner size="md" />
			<Spinner size="lg" />
		</div>
	{/snippet}
</Story>

<Story name="Custom messages" args={{ messages: { label: 'Saving your changes' } }} />

<Story name="In a button">
	{#snippet template()}
		<Button disabled><Spinner size="sm" messages={{ label: 'Saving' }} /> Saving</Button>
	{/snippet}
</Story>
