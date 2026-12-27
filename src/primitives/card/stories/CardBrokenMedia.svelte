<script lang="ts">
	import { Card } from '#lib/primitives/card';

	import P from '#lib/primitives/typography/p/P.svelte';
</script>

<div style="width: 24rem">
	<Card.Root>
		<Card.Media src="/missing.jpg" alt="Preview" />
		<Card.Content><P>The image failed to load, so a placeholder is shown.</P></Card.Content>
	</Card.Root>
</div>
