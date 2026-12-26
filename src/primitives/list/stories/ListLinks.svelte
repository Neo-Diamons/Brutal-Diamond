<script lang="ts">
	import List from '#lib/primitives/list/ListRoot.svelte';
	import ListItem from '#lib/primitives/list/ListItem.svelte';
</script>

<div style="width: 22rem">
	<List>
		<ListItem href="#reference" active>API reference</ListItem>
		<ListItem href="#spec" target="_blank" rel="noreferrer noopener">OpenAPI document</ListItem>
	</List>
</div>
