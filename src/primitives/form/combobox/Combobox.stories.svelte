<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';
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
				<Combobox.Content messages={{ empty: 'No country found' }}>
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
				<Combobox.Content messages={{ empty: 'Nothing found' }}>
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

<Story
	name="Multiple"
	play={async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const input = canvas.getByRole('combobox', { name: 'Country' });

		await userEvent.click(input);
		await userEvent.click(canvas.getByRole('option', { name: 'France' }));
		await userEvent.click(canvas.getByRole('option', { name: 'Belgium' }));

		await userEvent.click(canvas.getByRole('option', { name: 'France' }));
		await expect(canvas.getByRole('list', { name: 'Selected' })).toHaveTextContent('Belgium');
		await expect(canvas.getByRole('list', { name: 'Selected' })).not.toHaveTextContent('France');
	}}
>
	{#snippet template()}
		<div style="width: 20rem">
			<Combobox.Root label="Country" multiple value={[]}>
				<Combobox.Input placeholder="Type a country" />
				<Combobox.Content messages={{ empty: 'No country found' }}>
					<Combobox.Item value="fr">France</Combobox.Item>
					<Combobox.Item value="be">Belgium</Combobox.Item>
					<Combobox.Item value="it">Italy</Combobox.Item>
					<Combobox.Item value="de">Germany</Combobox.Item>
					<Combobox.Item value="es">Spain</Combobox.Item>
					<Combobox.Item value="pt">Portugal</Combobox.Item>
					<Combobox.Item value="nl">Netherlands</Combobox.Item>
					<Combobox.Item value="ch">Switzerland</Combobox.Item>
					<Combobox.Item value="lu">Luxembourg</Combobox.Item>
					<Combobox.Item value="at">Austria</Combobox.Item>
					<Combobox.Item value="ie">Ireland</Combobox.Item>
				</Combobox.Content>
			</Combobox.Root>
		</div>
	{/snippet}
</Story>

<Story
	name="Multiple compact"
	play={async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const input = canvas.getByRole('combobox', { name: 'Country' });

		await userEvent.click(input);
		await userEvent.click(canvas.getByRole('option', { name: 'France' }));
		await userEvent.click(canvas.getByRole('option', { name: 'Belgium' }));

		await expect(canvas.getByText('+1')).toBeVisible();
		await userEvent.click(canvas.getByRole('option', { name: 'Italy' }));
		await expect(canvas.getByText('+2')).toBeVisible();
	}}
>
	{#snippet template()}
		<div style="width: 20rem">
			<Combobox.Root label="Country" multiple value={[]}>
				<Combobox.Input compact placeholder="Type a country" />
				<Combobox.Content messages={{ empty: 'No country found' }}>
					<Combobox.Item value="fr">France</Combobox.Item>
					<Combobox.Item value="be">Belgium</Combobox.Item>
					<Combobox.Item value="it">Italy</Combobox.Item>
					<Combobox.Item value="de">Germany</Combobox.Item>
					<Combobox.Item value="es">Spain</Combobox.Item>
					<Combobox.Item value="pt">Portugal</Combobox.Item>
					<Combobox.Item value="nl">Netherlands</Combobox.Item>
					<Combobox.Item value="ch">Switzerland</Combobox.Item>
					<Combobox.Item value="lu">Luxembourg</Combobox.Item>
					<Combobox.Item value="at">Austria</Combobox.Item>
					<Combobox.Item value="ie">Ireland</Combobox.Item>
				</Combobox.Content>
			</Combobox.Root>
		</div>
	{/snippet}
</Story>
