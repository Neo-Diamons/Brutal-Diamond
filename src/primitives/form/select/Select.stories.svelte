<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { expect, userEvent, within } from 'storybook/test';

	import BookOpenIcon from 'phosphor-svelte/lib/BookOpenIcon';
	import ListBulletsIcon from 'phosphor-svelte/lib/ListBulletsIcon';
	import PauseIcon from 'phosphor-svelte/lib/PauseIcon';

	import { Badge } from '../../badge';
	import { Select } from '.';
	import SelectRoot from './SelectRoot.svelte';

	const { Story } = defineMeta({
		title: 'Primitives/Form/Select',
		component: SelectRoot,
		args: {
			id: 'column',
			label: 'Column',
			options: [
				{ value: 'todo', label: 'To do' },
				{ value: 'doing', label: 'Doing' },
				{ value: 'done', label: 'Done' }
			]
		}
	});
</script>

<Story
	name="Default"
	play={async ({ canvasElement }) => {
		const select = within(canvasElement).getByLabelText('Column');
		await userEvent.selectOptions(select, 'doing');
		await expect(select).toHaveValue('doing');
	}}
/>

<Story
	name="Without label"
	args={{ label: undefined, 'aria-label': 'Column' }}
	play={async ({ canvasElement }) => {
		const select = within(canvasElement).getByRole('combobox', { name: 'Column' });
		await userEvent.selectOptions(select, 'doing');
		await expect(select).toHaveValue('doing');
	}}
/>

<Story name="Required" args={{ required: true }} />

<Story name="Disabled" args={{ disabled: true, value: 'done' }} />

<Story
	name="Grouped"
	args={{
		label: 'Produce',
		options: [
			{
				label: 'Vegetables',
				options: [
					{ value: 'carrot', label: 'Carrot' },
					{ value: 'leek', label: 'Leek' }
				]
			},
			{ label: 'Fruits', options: [{ value: 'apple', label: 'Apple' }] }
		]
	}}
>
	{#snippet template(args)}
		<div style="width: 20rem">
			<Select.Root {...args} />
		</div>
	{/snippet}
</Story>

<Story
	name="Composed"
	args={{ options: undefined }}
	parameters={{ docs: { story: { height: '12rem' } } }}
	play={async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const trigger = canvas.getByRole('combobox', { name: 'Status' });

		await userEvent.click(trigger);
		await expect(trigger).toHaveAttribute('aria-expanded', 'true');

		await userEvent.click(canvas.getByRole('option', { name: /All/ }));
		await expect(trigger).toHaveTextContent('All');
		await expect(trigger).toHaveAttribute('aria-expanded', 'false');
	}}
>
	{#snippet template()}
		<div style="width: 20rem">
			<Select.Root label="Status" value="reading">
				<Select.Trigger>
					{#snippet children({ value, label })}
						{#if value === 'all'}
							<ListBulletsIcon weight="bold" aria-hidden="true" style="flex-shrink: 0" />
						{:else if value === 'reading'}
							<BookOpenIcon weight="bold" aria-hidden="true" style="flex-shrink: 0" />
						{:else if value === 'paused'}
							<PauseIcon weight="bold" aria-hidden="true" style="flex-shrink: 0" />
						{/if}
						{label}
					{/snippet}
				</Select.Trigger>
				<Select.Content>
					<Select.Item value="all" label="All">
						<ListBulletsIcon weight="bold" aria-hidden="true" style="flex-shrink: 0" />
						All
						<span style="display: flex; margin-inline-start: auto"><Badge>221</Badge></span>
					</Select.Item>
					<Select.Item value="reading" label="Reading">
						<BookOpenIcon weight="bold" aria-hidden="true" style="flex-shrink: 0" />
						Reading
						<span style="display: flex; margin-inline-start: auto"><Badge>175</Badge></span>
					</Select.Item>
					<Select.Item value="paused" label="Paused" disabled>
						<PauseIcon weight="bold" aria-hidden="true" style="flex-shrink: 0" />
						Paused
						<span style="display: flex; margin-inline-start: auto"><Badge>0</Badge></span>
					</Select.Item>
				</Select.Content>
			</Select.Root>
		</div>
	{/snippet}
</Story>

<Story
	name="Composed grouped"
	args={{ options: undefined }}
	parameters={{ docs: { story: { height: '21rem' } } }}
	play={async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const trigger = canvas.getByRole('combobox', { name: 'Produce' });

		await userEvent.click(trigger);
		await userEvent.click(canvas.getByRole('option', { name: 'Carrot' }));
		await expect(trigger).toHaveTextContent('Carrot');
	}}
>
	{#snippet template()}
		<div style="width: 20rem">
			<Select.Root label="Produce" value="apple">
				<Select.Trigger />
				<Select.Content>
					<Select.Group label="Vegetables">
						<Select.Item value="carrot">Carrot</Select.Item>
						<Select.Item value="leek">Leek</Select.Item>
						<Select.Item value="beet">Beet</Select.Item>
					</Select.Group>
					<Select.Group label="Fruits">
						<Select.Item value="apple">Apple</Select.Item>
						<Select.Item value="pear">Pear</Select.Item>
					</Select.Group>
				</Select.Content>
			</Select.Root>
		</div>
	{/snippet}
</Story>
