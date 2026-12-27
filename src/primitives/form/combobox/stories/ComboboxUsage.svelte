<script lang="ts">
	import { Combobox } from '#lib/primitives/form/combobox';
	import ComboboxRoot from '#lib/primitives/form/combobox/ComboboxRoot.svelte';

	import type { ComponentProps } from 'svelte';

	let args: ComponentProps<typeof ComboboxRoot> = $props();
</script>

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
