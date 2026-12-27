<script lang="ts">
	import Button from '#lib/primitives/button/Button.svelte';

	import ListIcon from 'phosphor-svelte/lib/ListIcon';

	let { onclick }: { onclick?: (event: MouseEvent) => void } = $props();
</script>

<div style="display: flex; flex-wrap: wrap; align-items: center; gap: var(--gap-md)">
	<Button><ListIcon weight="bold" aria-hidden="true" />Menu</Button>
	<Button icon aria-label="Open menu" {onclick}>
		<ListIcon size={24} weight="bold" aria-hidden="true" />
	</Button>
</div>
