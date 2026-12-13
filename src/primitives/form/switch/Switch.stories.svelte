<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { expect, userEvent, within } from 'storybook/test';

	import Switch from './Switch.svelte';

	const { Story } = defineMeta({
		title: 'Primitives/Form/Switch',
		component: Switch,
		args: { label: 'Notifications' }
	});
</script>

<Story
	name="Default"
	play={async ({ canvasElement }) => {
		const toggle = within(canvasElement).getByRole('switch', { name: 'Notifications' });
		await userEvent.click(toggle);
		await expect(toggle).toBeChecked();
	}}
/>

<Story name="On" args={{ checked: true }} />

<Story
	name="Required"
	args={{ required: true }}
	play={async ({ canvasElement }) => {
		await expect(
			within(canvasElement).getByRole('switch', { name: /Notifications/ })
		).toBeRequired();
	}}
/>

<Story
	name="Disabled"
	play={async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(canvas.getByRole('switch', { name: 'Off' })).toBeDisabled();
		await expect(canvas.getByRole('switch', { name: 'On' })).toBeChecked();
	}}
>
	{#snippet template()}
		<div style="display: flex; flex-direction: column; gap: 8px">
			<Switch label="Off" disabled />
			<Switch label="On" checked disabled />
		</div>
	{/snippet}
</Story>

<Story
	name="Invalid"
	args={{ 'aria-invalid': 'true', required: true }}
	play={async ({ canvasElement }) => {
		await expect(within(canvasElement).getByRole('switch')).toBeInvalid();
	}}
/>
