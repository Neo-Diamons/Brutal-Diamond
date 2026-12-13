<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { expect, userEvent, within } from 'storybook/test';

	import { Radio } from '.';
	import RadioRoot from './RadioRoot.svelte';

	const { Story } = defineMeta({
		title: 'Primitives/Form/Radio',
		component: RadioRoot,
		args: { label: 'Plan', name: 'plan', value: 'free' }
	});
</script>

<Story
	name="Default"
	play={async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await userEvent.click(canvas.getByRole('radio', { name: 'Pro' }));
		await expect(canvas.getByRole('radio', { name: 'Pro' })).toBeChecked();
		await expect(canvas.getByRole('radio', { name: 'Free' })).not.toBeChecked();
	}}
>
	{#snippet template(args)}
		<Radio.Root {...args}>
			<Radio.Item value="free" label="Free" />
			<Radio.Item value="pro" label="Pro" />
			<Radio.Item value="team" label="Team" disabled />
		</Radio.Root>
	{/snippet}
</Story>

<Story
	name="Required"
	args={{ required: true, value: undefined }}
	play={async ({ canvasElement }) => {
		await expect(within(canvasElement).getByRole('radio', { name: 'Free' })).toBeRequired();
	}}
>
	{#snippet template(args)}
		<Radio.Root {...args}>
			<Radio.Item value="free" label="Free" />
			<Radio.Item value="pro" label="Pro" />
			<Radio.Item value="team" label="Team" disabled />
		</Radio.Root>
	{/snippet}
</Story>

<Story name="Disabled" args={{ disabled: true }}>
	{#snippet template(args)}
		<Radio.Root {...args}>
			<Radio.Item value="free" label="Free" />
			<Radio.Item value="pro" label="Pro" />
			<Radio.Item value="team" label="Team" />
		</Radio.Root>
	{/snippet}
</Story>

<Story
	name="Invalid"
	args={{ 'aria-invalid': 'true', required: true, value: undefined }}
	play={async ({ canvasElement }) => {
		await expect(within(canvasElement).getByRole('group', { name: /Plan/ })).toBeInvalid();
	}}
>
	{#snippet template(args)}
		<Radio.Root {...args}>
			<Radio.Item value="free" label="Free" />
			<Radio.Item value="pro" label="Pro" />
			<Radio.Item value="team" label="Team" />
		</Radio.Root>
	{/snippet}
</Story>
