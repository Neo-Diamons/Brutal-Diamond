<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { expect, within } from 'storybook/test';

	import Avatar from './Avatar.svelte';

	const picture =
		"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 96 96'><rect width='96' height='96' fill='%23ffffff'/><circle cx='48' cy='38' r='16' fill='%23000000'/><path d='M16 104c0-22 14-38 32-38s32 16 32 38z' fill='%23000000'/></svg>";

	const { Story } = defineMeta({
		title: 'Primitives/Avatar',
		component: Avatar,
		argTypes: {
			size: { control: 'select', options: ['sm', 'md', 'lg'] }
		},
		args: { name: 'Ada Lovelace' }
	});
</script>

<Story
	name="Initials"
	play={async ({ canvasElement }) => {
		await expect(within(canvasElement).getByRole('img', { name: 'Ada Lovelace' })).toBeVisible();
	}}
/>

<Story
	name="Picture"
	args={{ src: picture }}
	play={async ({ canvasElement }) => {
		await expect(within(canvasElement).getByRole('img', { name: 'Ada Lovelace' })).toBeVisible();
	}}
/>

<Story name="Broken picture" args={{ src: 'https://invalid.invalid/missing.png' }} />

<Story name="Sizes">
	{#snippet template()}
		<div style="display: flex; align-items: center; gap: 1rem">
			<Avatar name="Ada Lovelace" size="sm" />
			<Avatar name="Ada Lovelace" />
			<Avatar name="Ada Lovelace" size="lg" />
		</div>
	{/snippet}
</Story>
