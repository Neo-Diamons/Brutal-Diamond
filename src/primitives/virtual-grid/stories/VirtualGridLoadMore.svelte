<script lang="ts">
	import type { ComponentProps } from 'svelte';
	import { primaryImage } from '#lib/testing/story/primary-image.svelte';
	import { Card } from '#lib/primitives/card';
	import ArrowsClockwiseIcon from 'phosphor-svelte/lib/ArrowsClockwiseIcon';
	import { Button } from '#lib/primitives/button';
	import { H2 } from '#lib/primitives/typography';
	import { Notice } from '#lib/primitives/notice';
	import { Spinner } from '#lib/primitives/spinner';
	import VirtualGrid from '#lib/primitives/virtual-grid/VirtualGrid.svelte';

	let args: ComponentProps<typeof VirtualGrid> = $props();

	const pageSize = 30;

	const total = 150;

	function fetchPage(from: number, count: number): Promise<number[]> {
		return new Promise((resolve) => {
			setTimeout(() => resolve(Array.from({ length: count }, (_, index) => from + index)), 400);
		});
	}

	let loaded = $state(Array.from({ length: pageSize }, (_, id) => id));

	let loading = $state(false);

	async function loadMore(): Promise<void> {
		if (loading || loaded.length >= total) return;

		loading = true;
		loaded.push(...(await fetchPage(loaded.length, Math.min(pageSize, total - loaded.length))));
		loading = false;
	}

	const placeholder = primaryImage(400, 400);

	const captionHeight = 88;
</script>

<div style="width: 56rem; max-width: 100%">
	<VirtualGrid
		label="Photos"
		viewportHeight="28rem"
		columns={args.columns}
		overscan={args.overscan}
		items={loaded}
		cellSize={(width) => width + captionHeight}
	>
		{#snippet header()}
			<div class="heading">
				<H2>Photos</H2>
			</div>
		{/snippet}
		{#snippet item(id)}
			<Card.Root class="fill">
				<Card.Media src={placeholder.src} alt="Photo {id + 1}" />
				<Card.Content>
					<strong>Photo {id + 1}</strong>
				</Card.Content>
			</Card.Root>
		{/snippet}
		{#snippet footer()}
			<div class="more">
				{#if loaded.length >= total}
					<Notice>That is all the photos.</Notice>
					<Button variant="outline" block onclick={() => (loaded = loaded.slice(0, pageSize))}>
						Start over
					</Button>
				{:else}
					<Button variant="secondary" block disabled={loading} onclick={loadMore}>
						{#if loading}
							<Spinner size="sm" messages={{ label: 'Loading' }} />
						{:else}
							<ArrowsClockwiseIcon weight="bold" aria-hidden="true" />
						{/if}
						Load more
					</Button>
				{/if}
			</div>
		{/snippet}
	</VirtualGrid>
</div>

<style>
	.heading {
		padding-block: var(--gap-md);
	}
	.more {
		display: flex;
		flex-direction: column;
		gap: var(--gap-md);
		padding-block: var(--gap-lg) var(--gap-md);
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
