<script lang="ts">
	import { Combobox } from '#lib/primitives/form/combobox';

	let {
		value = $bindable(),
		disabled = false,
		onchange
	}: { value?: string; disabled?: boolean; onchange?: (value: string) => void } = $props();
</script>

<Combobox.Root label="Produce" name="produce" bind:value {disabled} {onchange}>
	<Combobox.Input placeholder="Type a produce" />
	<Combobox.Content messages={{ empty: 'Nothing found' }}>
		<Combobox.Group label="Vegetables">
			<Combobox.Item value="carrot">Carrot</Combobox.Item>
			<Combobox.Item value="leek" disabled>Leek</Combobox.Item>
		</Combobox.Group>
		<Combobox.Group label="Fruits">
			<Combobox.Item value="apple">Apple</Combobox.Item>
			<Combobox.Item value="apricot">Apricot</Combobox.Item>
		</Combobox.Group>
		<Combobox.Item value="cafe">Café</Combobox.Item>
	</Combobox.Content>
</Combobox.Root>
<p data-testid="value">{value ?? 'none'}</p>
