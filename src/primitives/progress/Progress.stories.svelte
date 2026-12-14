<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { expect, within } from 'storybook/test';

	import Progress from './Progress.svelte';

	const { Story } = defineMeta({
		title: 'Primitives/Progress',
		component: Progress,
		argTypes: {
			value: { control: { type: 'range', min: 0, max: 100 } },
			max: { control: 'number' },
			label: { control: 'text' },
			showValue: { control: 'boolean' }
		}
	});
</script>

<Story
	name="Default"
	args={{ label: 'Upload', value: 40, showValue: true }}
	play={async ({ canvasElement }) => {
		const bar = within(canvasElement).getByRole('progressbar', { name: 'Upload' });
		await expect(bar).toHaveAttribute('aria-valuenow', '40');
	}}
>
	{#snippet template(args)}
		<div style="width: 20rem"><Progress {...args} /></div>
	{/snippet}
</Story>

<Story
	name="Indeterminate"
	args={{ label: 'Syncing' }}
	play={async ({ canvasElement }) => {
		const bar = within(canvasElement).getByRole('progressbar', { name: 'Syncing' });
		await expect(bar).not.toHaveAttribute('aria-valuenow');
	}}
>
	{#snippet template(args)}
		<div style="width: 20rem"><Progress {...args} /></div>
	{/snippet}
</Story>

<Story
	name="Complete"
	args={{ label: 'Install', value: 100, showValue: true }}
	play={async ({ canvasElement }) => {
		const bar = within(canvasElement).getByRole('progressbar', { name: 'Install' });
		await expect(bar).toHaveAttribute('aria-valuenow', '100');
	}}
>
	{#snippet template(args)}
		<div style="width: 20rem"><Progress {...args} /></div>
	{/snippet}
</Story>
