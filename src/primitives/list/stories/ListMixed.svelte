<script lang="ts">
	import List from '#lib/primitives/list/ListRoot.svelte';
	import ListItem from '#lib/primitives/list/ListItem.svelte';
</script>

<div style="width: 22rem">
	<List>
		<ListItem badge="1" description="A button">Open settings</ListItem>
		<ListItem badge="2" description="A link" href="#reference">API reference</ListItem>
		<ListItem badge="3" description="A button" active>Sign out</ListItem>
		<ListItem badge="4" description="An external link" href="#spec" target="_blank">
			OpenAPI document
		</ListItem>
	</List>
</div>
