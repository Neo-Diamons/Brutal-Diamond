<script lang="ts">
	import { Combobox } from '#lib/primitives/form/combobox';

	const regions = ['North', 'South', 'East', 'West'];
	const places = Array.from({ length: 500 }, (_, index) => ({
		value: String(index + 1),
		label: `Place ${index + 1}`,
		region: regions[index % regions.length]
	}));
</script>

<div style="width: 20rem">
	<Combobox.Root label="Place">
		<Combobox.Input placeholder="Type a place" />
		<Combobox.Content items={places}>
			{#snippet item(place)}
				{place.label} · {place.region}
			{/snippet}
		</Combobox.Content>
	</Combobox.Root>
</div>
