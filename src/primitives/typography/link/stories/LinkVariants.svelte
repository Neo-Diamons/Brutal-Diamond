<script lang="ts">
	import Link from '#lib/primitives/typography/link/Link.svelte';
</script>

<div style="display: flex; flex-wrap: wrap; align-items: center; gap: var(--gap-md)">
	<Link href="#primary">Primary</Link>
	<Link href="#secondary" variant="secondary">Secondary</Link>
	<Link href="#plain" variant="plain">Plain</Link>
</div>
