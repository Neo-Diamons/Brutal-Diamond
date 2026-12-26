<script lang="ts">
	import { untrack } from 'svelte';

	import { Card } from '#lib/primitives/card';

	let { width = '40rem', start }: { width?: string; start?: boolean } = $props();

	let bound = $state(untrack(() => start ?? false));
</script>

<div style:width>
	<Card.Root orientation="horizontal" bind:narrow={bound}>
		{#snippet children({ narrow })}
			<Card.Content>{narrow ? 'Compact' : 'Roomy'}</Card.Content>
		{/snippet}
	</Card.Root>
	<output>{bound ? 'bound narrow' : 'bound wide'}</output>
</div>
