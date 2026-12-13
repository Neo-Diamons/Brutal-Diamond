<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { expect, userEvent, within } from 'storybook/test';

	import Checkbox from './Checkbox.svelte';

	let channels = $state({ email: true, sms: false });
	const allChannels = $derived(channels.email && channels.sms);
	const someChannels = $derived((channels.email || channels.sms) && !allChannels);

	function toggleChannels(): void {
		const next = !allChannels;
		channels = { email: next, sms: next };
	}

	const { Story } = defineMeta({
		title: 'Primitives/Form/Checkbox',
		component: Checkbox,
		args: { label: 'Accept the terms' }
	});
</script>

<Story
	name="Default"
	play={async ({ canvasElement }) => {
		const box = within(canvasElement).getByRole('checkbox', { name: 'Accept the terms' });
		await userEvent.click(box);
		await expect(box).toBeChecked();
	}}
/>

<Story name="Checked" args={{ checked: true }} />

<Story
	name="Indeterminate"
	args={{ indeterminate: true }}
	play={async ({ canvasElement }) => {
		const box = within(canvasElement).getByRole('checkbox', { name: 'Accept the terms' });
		await expect(box).toBePartiallyChecked();
	}}
/>

<Story
	name="Group"
	play={async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const all = canvas.getByRole('checkbox', { name: 'All channels' });
		const email = canvas.getByRole('checkbox', { name: 'Email' });

		await expect(email).toBeChecked();
		await expect(all).toBePartiallyChecked();
		await userEvent.click(canvas.getByRole('checkbox', { name: 'SMS' }));
		await expect(all).toBeChecked();
		await userEvent.click(email);
		await expect(all).toBePartiallyChecked();
		await userEvent.click(all);
		await expect(all).toBeChecked();
	}}
>
	{#snippet template()}
		<div style="display: flex; flex-direction: column; gap: 8px">
			<Checkbox
				label="All channels"
				checked={allChannels}
				indeterminate={someChannels}
				onchange={toggleChannels}
			/>
			<Checkbox label="Email" bind:checked={channels.email} />
			<Checkbox label="SMS" bind:checked={channels.sms} />
		</div>
	{/snippet}
</Story>

<Story
	name="Required"
	args={{ required: true }}
	play={async ({ canvasElement }) => {
		await expect(within(canvasElement).getByRole('checkbox', { name: /Accept/ })).toBeRequired();
	}}
/>

<Story
	name="Disabled"
	play={async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(canvas.getByRole('checkbox', { name: 'Unchecked' })).toBeDisabled();
		await expect(canvas.getByRole('checkbox', { name: 'Checked' })).toBeChecked();
		await expect(canvas.getByRole('checkbox', { name: 'Indeterminate' })).toBePartiallyChecked();
	}}
>
	{#snippet template()}
		<div style="display: flex; flex-direction: column; gap: 8px">
			<Checkbox label="Unchecked" disabled />
			<Checkbox label="Checked" checked disabled />
			<Checkbox label="Indeterminate" indeterminate disabled />
		</div>
	{/snippet}
</Story>

<Story
	name="Invalid"
	args={{ 'aria-invalid': 'true', required: true }}
	play={async ({ canvasElement }) => {
		await expect(within(canvasElement).getByRole('checkbox')).toBeInvalid();
	}}
/>
