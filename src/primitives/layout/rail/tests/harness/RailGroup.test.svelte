<script lang="ts">
	import RailGroup from '#lib/primitives/layout/rail/RailGroup.svelte';
</script>

<ul>
	<RailGroup data-testid="first" label="Mail">
		<li><a href="#a">Alpha</a></li>
	</RailGroup>
	<RailGroup data-testid="second" divider label="Workspace">
		<li><a href="#b">Beta</a></li>
	</RailGroup>
</ul>
