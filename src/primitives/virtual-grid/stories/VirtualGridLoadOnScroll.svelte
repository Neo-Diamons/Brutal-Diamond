<script lang="ts">
	import type { ComponentProps } from 'svelte';
	import { primaryImage } from '#lib/testing/story/primary-image.svelte';
	import { Card } from '#lib/primitives/card';
	import { Spinner } from '#lib/primitives/spinner';
	import VirtualGrid from '#lib/primitives/virtual-grid/VirtualGrid.svelte';

	let args: ComponentProps<typeof VirtualGrid> = $props();

	const pageSize = 30;

	function fetchPage(from: number, count: number): Promise<number[]> {
		return new Promise((resolve) => {
			setTimeout(() => resolve(Array.from({ length: count }, (_, index) => from + index)), 400);
		});
	}

	let streamed = $state(Array.from({ length: pageSize }, (_, id) => id));

	let streaming = $state(false);

	async function streamMore(): Promise<void> {
		if (streaming) return;

		streaming = true;
		streamed.push(...(await fetchPage(streamed.length, pageSize)));
		streaming = false;
	}

	const placeholder = primaryImage(400, 400);

	const ratios = [1, 0.75, 1.5, 0.66, 1.78, 0.8];

	const captionHeight = 88;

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
		items={streamed}
		size={(id, width) => cardHeight({ ratio: ratios[(id * 7) % ratios.length] }, width)}
		onreachend={streamMore}
	>
		{#snippet item(id)}
			<Card.Root class="fill">
				<Card.Media src={placeholder.src} alt="Photo {id + 1}" />
				<Card.Content>
					<strong>Photo {id + 1}</strong>
				</Card.Content>
			</Card.Root>
		{/snippet}
	</VirtualGrid>
	<p class="status">
		{#if streaming}<Spinner size="sm" messages={{ label: 'Loading more photos' }} />{/if}
		{streamed.length} photos
	</p>
</div>

<style>
	.status {
		display: flex;
		align-items: center;
		gap: var(--gap-md);
	}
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
