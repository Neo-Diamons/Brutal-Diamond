<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { expect, within } from 'storybook/test';

	import Kbd from './Kbd.svelte';

	const { Story } = defineMeta({
		title: 'Primitives/Kbd',
		component: Kbd,
		argTypes: { variant: { control: 'select', options: ['key', 'plain'] } }
	});
</script>

<Story
	name="Key"
	play={async ({ canvasElement }) => {
		await expect(within(canvasElement).getByText('K')).toBeVisible();
	}}
>
	{#snippet template(args)}
		<p>Press <Kbd {...args}>⌘</Kbd> + <Kbd {...args}>K</Kbd> to search.</p>
	{/snippet}
</Story>

<Story name="Plain" args={{ variant: 'plain' }}>
	{#snippet template(args)}
		<p>Save with <Kbd {...args}>Ctrl+S</Kbd>.</p>
	{/snippet}
</Story>
