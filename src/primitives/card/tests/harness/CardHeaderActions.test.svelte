<script lang="ts">
	import type { Snippet } from 'svelte';
	import { Card } from '#lib/primitives/card';

	let { title, actions }: { title: Snippet; actions: Snippet } = $props();
</script>

<Card.Root style="width: 20rem">
	<Card.Header {actions}>{@render title()}</Card.Header>
</Card.Root>
