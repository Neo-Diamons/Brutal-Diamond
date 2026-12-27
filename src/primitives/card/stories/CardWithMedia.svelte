<script lang="ts">
	import { Card } from '#lib/primitives/card';

	import P from '#lib/primitives/typography/p/P.svelte';
	import { primaryImage } from '#lib/testing/story/primary-image.svelte';

	const wide = primaryImage(400, 140);
</script>

<div style="width: 24rem">
	<Card.Root>
		<Card.Media src={wide.src} alt="Preview" />
		<Card.Content><P>Media sits flush at the top of the card.</P></Card.Content>
	</Card.Root>
</div>
