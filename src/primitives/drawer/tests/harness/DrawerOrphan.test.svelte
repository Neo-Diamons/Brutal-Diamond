<script lang="ts">
	import { Drawer } from '#lib/primitives/drawer/index';

	let { part }: { part: 'Trigger' | 'Content' } = $props();
	const Part = $derived(Drawer[part]);
</script>

<svelte:boundary>
	<Part />
	{#snippet failed(error)}
		<p role="alert">{(error as Error).message}</p>
	{/snippet}
</svelte:boundary>
