<script lang="ts">
	import { Avatar } from '#lib/primitives/avatar';
	import { List } from '#lib/primitives/list';
	import { Spinner } from '#lib/primitives/spinner';
	import VirtualList from '#lib/primitives/virtual-list/VirtualList.svelte';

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
	<VirtualList
		label="People"
		viewportHeight="24rem"
		items={streamed}
		estimate="4rem"
		onreachend={streamMore}
		class="people"
	>
		{#snippet item(id)}
			<List.Item>
				<Avatar name={people[id].name} />
				<span class="person">
					<strong>{people[id].name}</strong>
					<small>{people[id].role}</small>
				</span>
			</List.Item>
		{/snippet}
	</VirtualList>
	<p class="status">
		{#if streaming}<Spinner size="sm" messages={{ label: 'Loading more people' }} />{/if}
		{streamed.length} people
	</p>
</div>

<style>
	.status {
		display: flex;
		align-items: center;
		gap: var(--gap-md);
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
