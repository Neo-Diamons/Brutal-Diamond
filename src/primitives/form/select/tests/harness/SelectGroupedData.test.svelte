<script lang="ts">
	import { Combobox } from '#lib/primitives/form/combobox';
	import { Select } from '#lib/primitives/form/select';

	let {
		kind = 'select',
		multiple = false,
		value
	}: { kind?: 'select' | 'combobox'; multiple?: boolean; value?: string[] } = $props();

	const items = [
		{ value: 'water', label: 'Water' },
		{ label: 'Vegetables', items: [{ value: 'carrot', label: 'Carrot' }] },
		{ label: 'Fruits', items: [{ value: 'apple', label: 'Apple' }] }
	];
</script>

{#if kind === 'select'}
	<Select.Root label="Fruit" {multiple} {value}>
		<Select.Trigger />
		<Select.Content {items} />
	</Select.Root>
{:else}
	<Combobox.Root label="Fruit" {multiple} {value}>
		<Combobox.Input />
		<Combobox.Content {items} />
	</Combobox.Root>
{/if}
