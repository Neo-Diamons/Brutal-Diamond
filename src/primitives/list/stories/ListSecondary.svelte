<script lang="ts">
	import type { ComponentProps } from 'svelte';
	import List from '#lib/primitives/list/ListRoot.svelte';
	import ListItem from '#lib/primitives/list/ListItem.svelte';

	let args: ComponentProps<typeof List> = $props();

	let secondary = $state('all');

	const sites = ['Inbox', 'Projects', 'Archive'];
</script>

<div style="width: 18rem">
	<List {...args}>
		<ListItem active={secondary === 'all'} onclick={() => (secondary = 'all')}>All items</ListItem>
		{#each sites as site (site)}
			<ListItem active={secondary === site} onclick={() => (secondary = site)}>{site}</ListItem>
		{/each}
	</List>
</div>
