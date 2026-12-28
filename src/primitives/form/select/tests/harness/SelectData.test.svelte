<script lang="ts">
	import { Combobox } from '#lib/primitives/form/combobox';
	import { Select } from '#lib/primitives/form/select';

	let {
		kind = 'select',
		value,
		both = false
	}: { kind?: 'select' | 'combobox'; value?: string; both?: boolean } = $props();

	const items = [
		{ value: 'apple', label: 'Apple' },
		{ value: 'banana', label: 'Banana', disabled: true },
		{ value: 'cherry', label: 'Cherry' }
	];
</script>

{#if kind === 'select'}
	<Select.Root label="Fruit" {value}>
		<Select.Trigger />
		{#if both}
			<Select.Content {items}>
				<Select.Item value="date">Date</Select.Item>
			</Select.Content>
		{:else}
			<Select.Content {items} />
		{/if}
	</Select.Root>
{:else}
	<Combobox.Root label="Fruit" {value}>
		<Combobox.Input />
		{#if both}
			<Combobox.Content {items}>
				<Combobox.Item value="date">Date</Combobox.Item>
			</Combobox.Content>
		{:else}
			<Combobox.Content {items}>
				{#snippet item(fruit)}{fruit.label}{/snippet}
			</Combobox.Content>
		{/if}
	</Combobox.Root>
{/if}
