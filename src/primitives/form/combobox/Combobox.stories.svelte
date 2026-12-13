<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { expect, userEvent, within } from 'storybook/test';

	import { Combobox } from '.';
	import ComboboxRoot from './ComboboxRoot.svelte';

	const { Story } = defineMeta({
		title: 'Primitives/Form/Combobox',
		component: ComboboxRoot,
		args: { label: 'Country' }
	});
</script>

<Story
	name="Default"
	play={async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const input = canvas.getByRole('combobox', { name: 'Country' });

		await userEvent.click(input);
		await userEvent.keyboard('bel{Enter}');
		await expect(input).toHaveValue('Belgium');
	}}
>
	{#snippet template(args)}
		<div style="width: 20rem">
			<Combobox.Root {...args}>
				<Combobox.Input placeholder="Type a country" />
				<Combobox.Content emptyMessage="No country found">
					<Combobox.Item value="fr">France</Combobox.Item>
					<Combobox.Item value="be">Belgium</Combobox.Item>
					<Combobox.Item value="ch">Switzerland</Combobox.Item>
					<Combobox.Item value="ca">Canada</Combobox.Item>
				</Combobox.Content>
			</Combobox.Root>
		</div>
	{/snippet}
</Story>

<Story
	name="Grouped"
	args={{ label: 'Produce', value: 'apple' }}
	play={async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const input = canvas.getByRole('combobox', { name: 'Produce' });

		await expect(input).toHaveValue('Apple');
		await userEvent.click(input);
		await userEvent.click(canvas.getByRole('option', { name: 'Carrot' }));
		await expect(input).toHaveValue('Carrot');
	}}
>
	{#snippet template(args)}
		<div style="width: 20rem">
			<Combobox.Root {...args}>
				<Combobox.Input />
				<Combobox.Content emptyMessage="Nothing found">
					<Combobox.Group label="Vegetables">
						<Combobox.Item value="carrot">Carrot</Combobox.Item>
						<Combobox.Item value="leek" disabled>Leek</Combobox.Item>
					</Combobox.Group>
					<Combobox.Group label="Fruits">
						<Combobox.Item value="apple">Apple</Combobox.Item>
						<Combobox.Item value="pear">Pear</Combobox.Item>
					</Combobox.Group>
				</Combobox.Content>
			</Combobox.Root>
		</div>
	{/snippet}
</Story>

<Story name="Required" args={{ required: true }}>
	{#snippet template(args)}
		<div style="width: 20rem">
			<Combobox.Root {...args}>
				<Combobox.Input placeholder="Type a country" />
				<Combobox.Content>
					<Combobox.Item value="fr">France</Combobox.Item>
				</Combobox.Content>
			</Combobox.Root>
		</div>
	{/snippet}
</Story>

<Story name="Disabled" args={{ disabled: true, value: 'fr' }}>
	{#snippet template(args)}
		<div style="width: 20rem">
			<Combobox.Root {...args}>
				<Combobox.Input />
				<Combobox.Content>
					<Combobox.Item value="fr">France</Combobox.Item>
				</Combobox.Content>
			</Combobox.Root>
		</div>
	{/snippet}
</Story>

<Story
	name="Invalid"
	args={{ required: true }}
	play={async ({ canvasElement }) => {
		await expect(within(canvasElement).getByRole('combobox')).toBeInvalid();
	}}
>
	{#snippet template(args)}
		<div style="width: 20rem">
			<Combobox.Root {...args}>
				<Combobox.Input aria-invalid="true" placeholder="Type a country" />
				<Combobox.Content>
					<Combobox.Item value="fr">France</Combobox.Item>
				</Combobox.Content>
			</Combobox.Root>
		</div>
	{/snippet}
</Story>
