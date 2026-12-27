<script lang="ts">
	import Button from '#lib/primitives/button/Button.svelte';
</script>

<div style="display: flex; flex-wrap: wrap; align-items: center; gap: var(--gap-md)">
	<Button>Enabled</Button>
	<Button disabled>Disabled</Button>
	<Button variant="outline" aria-pressed="true">Pressed</Button>
	<Button variant="ghost" href="#current" aria-current="page">Current page</Button>
</div>
