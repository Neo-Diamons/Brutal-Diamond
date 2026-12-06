<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { expect, userEvent, within } from 'storybook/test';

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

{#snippet icon(path: string)}
	<svg
		width="1em"
		height="1em"
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		stroke-width="2"
		stroke-linecap="round"
		stroke-linejoin="round"
		aria-hidden="true"
		style="display: block; flex-shrink: 0"
	>
		<path d={path} />
	</svg>
{/snippet}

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
							{@render icon('M4 6h16M4 12h16M4 18h16')}
						{:else if value === 'reading'}
							{@render icon(
								'M2 4h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H2zM22 4h-7a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h8z'
							)}
						{:else if value === 'paused'}
							{@render icon('M8 5v14M16 5v14')}
						{/if}
						{label}
					{/snippet}
				</Select.Trigger>
				<Select.Content>
					<Select.Item value="all" label="All">
						{@render icon('M4 6h16M4 12h16M4 18h16')}
						All
						<span style="display: flex; margin-inline-start: auto"><Badge>221</Badge></span>
					</Select.Item>
					<Select.Item value="reading" label="Reading">
						{@render icon(
							'M2 4h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H2zM22 4h-7a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h8z'
						)}
						Reading
						<span style="display: flex; margin-inline-start: auto"><Badge>175</Badge></span>
					</Select.Item>
					<Select.Item value="paused" label="Paused" disabled>
						{@render icon('M8 5v14M16 5v14')}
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
