<script lang="ts">
	import VirtualGrid from '#lib/primitives/virtual-grid/VirtualGrid.svelte';

	import { primaryImage } from '#lib/testing/story/primary-image.svelte';
	import { Card } from '#lib/primitives/card';

	const placeholder = primaryImage(400, 400);
	const tiles = Array.from({ length: 100_000 }, (_, id) => id);
</script>

<div style="width: 56rem; max-width: 100%">
	<VirtualGrid
		label="Tiles"
		viewportHeight="28rem"
		items={tiles}
		columns={(width) => Math.max(2, Math.floor(width / 140))}
		cellSize={(width) => width}
	>
		{#snippet item(tile)}
			<Card.Root class="fill">
				<Card.Media src={placeholder.src} alt="Tile {tile + 1}" />
				<Card.Content>
					<small>Tile {tile + 1}</small>
				</Card.Content>
			</Card.Root>
		{/snippet}
	</VirtualGrid>
</div>

<style>
	:global(.fill) {
		block-size: 100%;
	}
	:global(.fill) :global(.card-media) {
		flex: 1;
		min-block-size: 0;
		--card-media-height: 100%;
	}
	:global(.fill) :global(.card-content) {
		flex: none;
	}
</style>
