<script lang="ts">
	import Badge from '#lib/primitives/badge/Badge.svelte';
</script>

<div style="display: flex; flex-wrap: wrap; align-items: center; gap: var(--gap-md)">
	<Badge>Primary</Badge>
	<Badge variant="secondary">Secondary</Badge>
	<Badge variant="outline">Outline</Badge>
	<Badge variant="destructive">Destructive</Badge>
</div>
