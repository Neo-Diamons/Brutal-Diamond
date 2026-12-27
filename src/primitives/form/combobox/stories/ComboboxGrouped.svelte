<script lang="ts">
	import { Combobox } from '#lib/primitives/form/combobox';
	import ComboboxRoot from '#lib/primitives/form/combobox/ComboboxRoot.svelte';

	import type { ComponentProps } from 'svelte';

	let args: ComponentProps<typeof ComboboxRoot> = $props();
</script>

<div style="width: 20rem">
	<Combobox.Root {...args}>
		<Combobox.Input />
		<Combobox.Content messages={{ empty: 'Nothing found' }}>
			<Combobox.Group label="Vegetables">
				<Combobox.Item value="carrot">Carrot</Combobox.Item>
				<Combobox.Item value="leek" disabled>Leek</Combobox.Item>
			</Combobox.Group>
			<Combobox.Group label="Fruits">
				<Combobox.Item value="apple">Apple</Combobox.Item>
				<Combobox.Item value="pear">Pear</Combobox.Item>
			</Combobox.Group>
		</Combobox.Content>
	</Combobox.Root>
</div>
