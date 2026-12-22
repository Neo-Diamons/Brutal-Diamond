<script lang="ts">
	import { Badge } from '#lib/primitives/badge';
	import { getSelect } from './context';

	const COMPACT_CHIPS = 1;

	let { compact = false }: { compact?: boolean } = $props();

	const select = getSelect('Select.Chips');
	const chips = $derived(
		compact ? select.selectedLabels.slice(0, COMPACT_CHIPS) : select.selectedLabels
	);
	const hiddenCount = $derived(select.selectedLabels.length - chips.length);
</script>

{#if chips.length > 0}
	<span class="chips" role="list" aria-label="Selected">
		{#each chips as chip (chip.value)}
			<span class="item" role="listitem"><Badge variant="secondary">{chip.label}</Badge></span>
		{/each}
		{#if hiddenCount > 0}
			<span class="item" role="listitem"><Badge variant="outline">+{hiddenCount}</Badge></span>
		{/if}
	</span>
{/if}

<style>
	@layer bd.components {
		.chips {
			display: contents;
		}

		.item {
			display: flex;
			align-items: center;
			flex: none;
			max-inline-size: 100%;
			white-space: nowrap;
		}
	}
</style>
