<script lang="ts">
	import { Combobox } from '.';

	let {
		value = $bindable([]),
		compact = false,
		disabled = false
	}: { value?: string[]; compact?: boolean; disabled?: boolean } = $props();
</script>

<Combobox.Root label="Countries" multiple bind:value {disabled}>
	<Combobox.Input {compact} placeholder="Type a country" />
	<Combobox.Content messages={{ empty: 'None' }}>
		<Combobox.Item value="fr">France</Combobox.Item>
		<Combobox.Item value="be">Belgium</Combobox.Item>
		<Combobox.Item value="it">Italy</Combobox.Item>
	</Combobox.Content>
</Combobox.Root>
<p data-testid="value">{value.join(',') || 'none'}</p>
