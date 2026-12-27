<script lang="ts">
	import Pagination from '#lib/primitives/pagination/Pagination.svelte';
	import { Card } from '#lib/primitives/card';
	import { List } from '#lib/primitives/list';
	import { H3 } from '#lib/primitives/typography';
	import { Caption } from '#lib/primitives/typography';

	let page = $state(1);

	const entries = $derived(Array.from({ length: 4 }, (_, index) => 960 - (page - 1) * 4 - index));
</script>

<div style="display: flex; flex-direction: column; gap: var(--gap-md); width: min(28rem, 90vw)">
	<Card.Root>
		<Card.Header>
			<div class="between">
				<H3>Audit log</H3>
				<Caption>Page {page} of 24</Caption>
			</div>
		</Card.Header>
		<Card.Content>
			<List.Root variant="secondary">
				{#each entries as entry (entry)}
					<List.Item badge="#{entry}">Deployment to production</List.Item>
				{/each}
			</List.Root>
			<Pagination {page} pageCount={24} onpagechange={(next) => (page = next)} />
		</Card.Content>
	</Card.Root>
</div>

<style>
	.between {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--gap-md);
	}
</style>
