<script lang="ts">
	import { Card } from '#lib/primitives/card';

	import P from '#lib/primitives/typography/p/P.svelte';
	import { primaryImage } from '#lib/testing/story/primary-image.svelte';

	const square = primaryImage(400, 400);
</script>

<div style="column-count: 2; column-gap: 1rem; width: 32rem">
	{#each ['1 / 1', '16 / 9', '4 / 3', '3 / 4'] as ratio (ratio)}
		<Card.Root style="break-inside: avoid; margin-bottom: 1rem">
			<Card.Media src={square.src} alt="Ratio {ratio}" {ratio} />
			<Card.Content><P>{ratio}</P></Card.Content>
		</Card.Root>
	{/each}
</div>
