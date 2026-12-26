<script lang="ts">
	import { Combobox } from '#lib/primitives/form/combobox';

	let { disabled = false }: { disabled?: boolean } = $props();
</script>

<Combobox.Root label="Status" value="open">
	<Combobox.Input />
	<Combobox.Content>
		<Combobox.Item
			value="open"
			label="Open issue"
			class="extra"
			data-kind="status"
			onclick={() => (document.body.dataset.clicked = 'open')}
		>
			{#snippet children({ selected, active })}
				Open {selected ? 'selected' : 'unselected'} {active ? 'active' : 'idle'}
			{/snippet}
		</Combobox.Item>
		<Combobox.Item
			value="closed"
			{disabled}
			onclick={() => (document.body.dataset.closedClicked = 'yes')}
			onmousemove={() => (document.body.dataset.closedMoved = 'yes')}
		>
			Closed
		</Combobox.Item>
	</Combobox.Content>
</Combobox.Root>
