<script lang="ts">
	import { Badge } from '#lib/primitives/badge';
	import { Select } from '#lib/primitives/form/select';

	let {
		value = $bindable(),
		disabled = false,
		required = false,
		onchange
	}: {
		value?: string;
		disabled?: boolean;
		required?: boolean;
		onchange?: (value: string) => void;
	} = $props();

	let produce = $state<string>();
</script>

<Select.Root label="Status" name="status" bind:value {disabled} {required} {onchange}>
	<Select.Trigger placeholder="Pick one" />
	<Select.Content>
		<Select.Item value="all" label="All">
			<Badge>221</Badge> All
		</Select.Item>
		<Select.Item value="reading" label="Reading">
			{#snippet children({ selected })}
				<Badge>175</Badge> Reading {selected ? '(current)' : ''}
			{/snippet}
		</Select.Item>
		<Select.Item value="paused" label="Paused" disabled>Paused</Select.Item>
	</Select.Content>
</Select.Root>
<p data-testid="value">{value ?? 'none'}</p>

<Select.Root label="Produce" bind:value={produce}>
	<Select.Trigger placeholder="Pick produce" />
	<Select.Content>
		<Select.Group label="Vegetables">
			<Select.Item value="carrot">Carrot</Select.Item>
			<Select.Item value="leek" disabled>Leek</Select.Item>
		</Select.Group>
		<Select.Group label="Fruits">
			<Select.Item value="apple">Apple</Select.Item>
		</Select.Group>
	</Select.Content>
</Select.Root>
