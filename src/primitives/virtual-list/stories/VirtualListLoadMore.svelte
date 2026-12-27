<script lang="ts">
	import { Avatar } from '#lib/primitives/avatar';
	import { List } from '#lib/primitives/list';
	import ArrowsClockwiseIcon from 'phosphor-svelte/lib/ArrowsClockwiseIcon';
	import { Button } from '#lib/primitives/button';
	import { H2 } from '#lib/primitives/typography';
	import { Notice } from '#lib/primitives/notice';
	import { Spinner } from '#lib/primitives/spinner';
	import VirtualList from '#lib/primitives/virtual-list/VirtualList.svelte';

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

	const firstNames = ['Ada', 'Grace', 'Alan', 'Linus', 'Margaret', 'Dennis', 'Barbara', 'Ken'];

	const lastNames = ['Lovelace', 'Hopper', 'Turing', 'Torvalds', 'Hamilton', 'Ritchie', 'Liskov'];

	const roles = ['Engineer', 'Designer', 'Product manager', 'Support', 'Researcher'];

	const people = Array.from({ length: 10000 }, (_, index) => ({
		id: index,
		name: `${firstNames[index % firstNames.length]} ${lastNames[(index * 3) % lastNames.length]}`,
		role: roles[index % roles.length],
		unread: index % 4 === 0 ? String((index % 9) + 1) : undefined
	}));
</script>

<div style="width: 34rem; max-width: 100%">
	<VirtualList label="People" viewportHeight="24rem" items={loaded} estimate="4rem" class="people">
		{#snippet header()}
			<div class="heading">
				<H2>People</H2>
			</div>
		{/snippet}
		{#snippet item(id)}
			<List.Item>
				<Avatar name={people[id].name} />
				<span class="person">
					<strong>{people[id].name}</strong>
					<small>{people[id].role}</small>
				</span>
			</List.Item>
		{/snippet}
		{#snippet footer()}
			<div class="more">
				{#if loaded.length >= total}
					<Notice>That is all the people.</Notice>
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
	</VirtualList>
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
	:global(.people) {
		--list-content-display: flex;
		--list-content-align: center;
		--list-content-gap: var(--gap-md);
		--list-badge-order: 1;
	}
	.person {
		display: flex;
		flex-direction: column;
		min-inline-size: 0;
	}
	.person small {
		font-weight: normal;
	}
</style>
