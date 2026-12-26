<script lang="ts">
	import { Combobox, type ComboboxInputProps } from '#lib/primitives/form/combobox';

	let {
		value = $bindable([]),
		compact = false,
		disabled = false,
		messages
	}: {
		value?: string[];
		compact?: boolean;
		disabled?: boolean;
		messages?: ComboboxInputProps['messages'];
	} = $props();
</script>

<Combobox.Root label="Countries" multiple bind:value {disabled}>
	<Combobox.Input {compact} {messages} placeholder="Type a country" />
	<Combobox.Content messages={{ empty: 'None' }}>
		<Combobox.Item value="fr">France</Combobox.Item>
		<Combobox.Item value="be">Belgium</Combobox.Item>
		<Combobox.Item value="it">Italy</Combobox.Item>
	</Combobox.Content>
</Combobox.Root>
<p data-testid="value">{value.join(',') || 'none'}</p>
