<script lang="ts">
	import VirtualList from '#lib/primitives/virtual-list/VirtualList.svelte';

	import { Avatar } from '#lib/primitives/avatar';
	import { List } from '#lib/primitives/list';

	import type { ComponentProps } from 'svelte';

	let args: ComponentProps<typeof VirtualList> = $props();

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
		{...args}
		items={people}
		key={(person) => person.id}
		class="people"
	>
		{#snippet item(person)}
			<List.Item badge={person.unread}>
				<Avatar name={person.name} />
				<span class="person">
					<strong>{person.name}</strong>
					<small>{person.role}</small>
				</span>
			</List.Item>
		{/snippet}
	</VirtualList>
</div>

<style>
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
