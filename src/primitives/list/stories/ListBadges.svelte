<script lang="ts">
	import List from '#lib/primitives/list/ListRoot.svelte';
	import ListItem from '#lib/primitives/list/ListItem.svelte';
</script>

<div style="width: 18rem">
	<List>
		<ListItem badge="•" active>All items</ListItem>
		<ListItem badge="12">Inbox</ListItem>
		<ListItem badge="NEW">Projects</ListItem>
	</List>
</div>
