<script lang="ts">
	import Badge from '#lib/primitives/badge/Badge.svelte';
	import AccordionItem from '#lib/primitives/accordion/AccordionItem.svelte';
</script>

<AccordionItem title="Charge card" data-testid="with-badge">
	{#snippet aside()}
		<span>1204 ms</span>
		<Badge variant="destructive">FAILED</Badge>
	{/snippet}
	Card declined
</AccordionItem>
