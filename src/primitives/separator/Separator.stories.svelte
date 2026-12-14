<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { expect, within } from 'storybook/test';

	import { P } from '#lib/primitives/typography';
	import Separator from './Separator.svelte';

	const { Story } = defineMeta({
		title: 'Primitives/Separator',
		component: Separator,
		argTypes: {
			orientation: { control: 'select', options: ['horizontal', 'vertical'] },
			decorative: { control: 'boolean' }
		}
	});
</script>

<Story
	name="Horizontal"
	play={async ({ canvasElement }) => {
		await expect(within(canvasElement).getByRole('separator')).toBeVisible();
	}}
>
	{#snippet template()}
		<P>Profile</P>
		<Separator />
		<P>Settings</P>
	{/snippet}
</Story>

<Story
	name="Vertical"
	play={async ({ canvasElement }) => {
		await expect(within(canvasElement).getByRole('separator')).toBeVisible();
	}}
>
	{#snippet template()}
		<div style="display: flex; gap: 1rem">
			<span>Docs</span>
			<Separator orientation="vertical" />
			<span>Blog</span>
		</div>
	{/snippet}
</Story>

<Story
	name="Decorative"
	play={async ({ canvasElement }) => {
		await expect(within(canvasElement).queryByRole('separator')).toBeNull();
	}}
>
	{#snippet template()}
		<div style="display: flex; gap: 1rem">
			<span>Docs</span>
			<Separator orientation="vertical" decorative />
			<span>Blog</span>
		</div>
	{/snippet}
</Story>
