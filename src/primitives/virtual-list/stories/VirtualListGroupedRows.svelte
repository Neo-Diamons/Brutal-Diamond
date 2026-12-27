<script lang="ts">
	import { Badge } from '#lib/primitives/badge';
	import { Card } from '#lib/primitives/card';
	import { primaryImage } from '#lib/testing/story/primary-image.svelte';
	import VirtualList from '#lib/primitives/virtual-list/VirtualList.svelte';
	import { type VirtualListMetrics } from '#lib/primitives/virtual-list/VirtualList.svelte';

	const placeholder = primaryImage(400, 400);

	const days = Array.from({ length: 60 }, (_, day) => ({
		label: `Day ${day + 1}`,
		cards: Array.from({ length: 1 + ((day * 5) % 9) }, (_, index) => ({
			id: `${day}-${index}`,
			title: `Card ${index + 1}`
		}))
	}));

	const minCardWidth = 120;

	const headerHeight = 40;

	const captionHeight = 64;

	function gridOf({ width, gap }: VirtualListMetrics): {
		columns: number;
		cardHeight: number;
	} {
		const columns = Math.max(2, Math.floor((width + gap) / (minCardWidth + gap)));
		const columnWidth = (width - (columns - 1) * gap) / columns;
		return { columns, cardHeight: columnWidth + captionHeight };
	}

	function groupHeight(cardCount: number, metrics: VirtualListMetrics): number {
		const { columns, cardHeight } = gridOf(metrics);
		const rows = Math.ceil(cardCount / columns);
		return headerHeight + metrics.gap + rows * cardHeight + (rows - 1) * metrics.gap;
	}
</script>

<div style="width: 60rem; max-width: 100%">
	<VirtualList
		class="days"
		label="Days"
		viewportHeight="30rem"
		items={days}
		size={(day, _, metrics) => groupHeight(day.cards.length, metrics)}
		key={(day) => day.label}
	>
		{#snippet item(day, index, metrics)}
			<li
				aria-posinset={index + 1}
				aria-setsize={days.length}
				style:block-size="{groupHeight(day.cards.length, metrics)}px"
			>
				<h3 style:block-size="{headerHeight}px">
					{day.label}
					<Badge variant="outline">{day.cards.length}</Badge>
				</h3>
				<div
					style:--columns={gridOf(metrics).columns}
					style:--card-height="{gridOf(metrics).cardHeight}px"
				>
					{#each day.cards as card (card.id)}
						<Card.Root>
							<Card.Media src={placeholder.src} alt={card.title} />
							<Card.Content>{card.title}</Card.Content>
						</Card.Root>
					{/each}
				</div>
			</li>
		{/snippet}
	</VirtualList>
</div>

<style>
	:global(.days) {
		--list-gap: calc(var(--gap-md) + var(--shadow-offset) * 2);
	}
	:global(.days) :global(li) {
		display: flex;
		flex-direction: column;
		gap: var(--list-gap);
	}
	:global(.days) :global(h3) {
		display: flex;
		align-items: center;
		gap: var(--gap-md);
		margin: 0;
	}
	:global(.days) :global(li > div) {
		display: grid;
		grid-template-columns: repeat(var(--columns), 1fr);
		grid-auto-rows: var(--card-height);
		gap: var(--list-gap);
	}
	:global(.days) :global(.card) {
		block-size: 100%;
	}
	:global(.days) :global(.card-media) {
		flex: 1;
		min-block-size: 0;
		--card-media-height: 100%;
	}
	:global(.days) :global(.card-content) {
		flex: none;
	}
</style>
