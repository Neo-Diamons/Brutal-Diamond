<script lang="ts">
	import List from '#lib/primitives/list/ListRoot.svelte';
	import ListItem from '#lib/primitives/list/ListItem.svelte';
</script>

<div style="width: 22rem">
	<List>
		<ListItem description="Everything in one place" active>All items</ListItem>
		<ListItem description="Three unread">Inbox</ListItem>
		<ListItem>Without description</ListItem>
	</List>
</div>
