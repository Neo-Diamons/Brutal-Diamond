<script lang="ts">
	import List from '#lib/primitives/list/ListRoot.svelte';
	import ListItem from '#lib/primitives/list/ListItem.svelte';
</script>

<div style="width: 18rem">
	<List>
		<ListItem badge="1" description="A description that is just as long as the label above it">
			A rather long item name that will be truncated with an ellipsis
		</ListItem>
	</List>
</div>
