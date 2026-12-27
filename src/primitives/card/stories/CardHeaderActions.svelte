<script lang="ts">
	import { Card } from '#lib/primitives/card';

	import Button from '#lib/primitives/button/Button.svelte';
	import H3 from '#lib/primitives/typography/h3/H3.svelte';
	import P from '#lib/primitives/typography/p/P.svelte';
</script>

<Card.Root style="width: 24rem">
	<Card.Header>
		<H3>Project</H3>
		<P>Updated today.</P>
		{#snippet actions()}
			<Button size="sm" variant="outline">Edit</Button>
		{/snippet}
	</Card.Header>
	<Card.Content><P>The actions stay at the end, even when the title wraps.</P></Card.Content>
</Card.Root>
