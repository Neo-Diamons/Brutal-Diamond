<script lang="ts">
	import List from '#lib/primitives/list/ListRoot.svelte';
	import ListItem from '#lib/primitives/list/ListItem.svelte';
</script>

<div style="width: 18rem">
	<List>
		<ListItem>Available</ListItem>
		<ListItem disabled>Disabled</ListItem>
		<ListItem href="#archive" disabled>Disabled link</ListItem>
	</List>
</div>
