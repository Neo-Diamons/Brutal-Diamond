<script lang="ts">
	import type { ComponentProps } from 'svelte';
	import { primaryImage } from '#lib/testing/story/primary-image.svelte';
	import { Card } from '#lib/primitives/card';
	import VirtualGrid from '#lib/primitives/virtual-grid/VirtualGrid.svelte';

	let args: ComponentProps<typeof VirtualGrid> = $props();

	const placeholder = primaryImage(400, 400);

	const ratios = [1, 0.75, 1.5, 0.66, 1.78, 0.8];

	const captionHeight = 88;

	const photos = Array.from({ length: 5000 }, (_, index) => ({
		id: index,
		ratio: ratios[(index * 7) % ratios.length]
	}));

	function cardHeight(photo: { ratio: number }, width: number): number {
		return width / photo.ratio + captionHeight;
	}
</script>

<div style="width: 56rem; max-width: 100%">
	<VirtualGrid
		label="Photos"
		viewportHeight="28rem"
		columns={args.columns}
		overscan={args.overscan}
		items={photos}
		size={cardHeight}
		key={(photo) => photo.id}
	>
		{#snippet item(photo)}
			<Card.Root class="fill">
				<Card.Media src={placeholder.src} alt="Photo {photo.id + 1}" />
				<Card.Content>
					<strong>Photo {photo.id + 1}</strong>
					<small>Ratio {photo.ratio}</small>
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
