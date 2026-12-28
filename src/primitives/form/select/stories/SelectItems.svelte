<script lang="ts">
	import { Select } from '#lib/primitives/form/select';

	const regions = ['North', 'South', 'East', 'West'];
	const places = Array.from({ length: 500 }, (_, index) => ({
		value: String(index + 1),
		label: `Place ${index + 1}`,
		region: regions[index % regions.length]
	}));
</script>

<div style="width: 20rem">
	<Select.Root label="Place">
		<Select.Trigger placeholder="Pick a place" />
		<Select.Content items={places}>
			{#snippet item(place)}
				{place.label} · {place.region}
			{/snippet}
		</Select.Content>
	</Select.Root>
</div>
