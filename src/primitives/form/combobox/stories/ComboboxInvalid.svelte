<script lang="ts">
	import type { ComponentProps } from 'svelte';
	import { Combobox } from '#lib/primitives/form/combobox';
	import ComboboxRoot from '#lib/primitives/form/combobox/ComboboxRoot.svelte';

	let args: ComponentProps<typeof ComboboxRoot> = $props();
</script>

<div style="width: 20rem">
	<Combobox.Root {...args}>
		<Combobox.Input aria-invalid="true" placeholder="Type a country" />
		<Combobox.Content>
			<Combobox.Item value="fr">France</Combobox.Item>
		</Combobox.Content>
	</Combobox.Root>
</div>
