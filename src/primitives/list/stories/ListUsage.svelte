<script lang="ts">
	import List from '#lib/primitives/list/ListRoot.svelte';
	import ListItem from '#lib/primitives/list/ListItem.svelte';

	import type { ComponentProps } from 'svelte';

	let args: ComponentProps<typeof List> = $props();

	let primary = $state('all');

	const sites = ['Inbox', 'Projects', 'Archive'];
</script>

<div style="width: 18rem">
	<List {...args}>
		<ListItem active={primary === 'all'} onclick={() => (primary = 'all')}>All items</ListItem>
		{#each sites as site (site)}
			<ListItem active={primary === site} onclick={() => (primary = site)}>{site}</ListItem>
		{/each}
	</List>
</div>
