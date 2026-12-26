<script lang="ts">
	import List from '#lib/primitives/list/ListRoot.svelte';
	import ListItem from '#lib/primitives/list/ListItem.svelte';
</script>

<div style="width: 18rem">
	<List ordered>
		<ListItem active>First</ListItem>
		<ListItem>Second</ListItem>
		<ListItem badge="★">Own badge, still counted</ListItem>
		<ListItem>Fourth</ListItem>
	</List>
</div>
