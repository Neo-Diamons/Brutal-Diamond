<script lang="ts">
	import { Card } from '#lib/primitives/card';

	import Button from '#lib/primitives/button/Button.svelte';
	import H3 from '#lib/primitives/typography/h3/H3.svelte';
	import P from '#lib/primitives/typography/p/P.svelte';
</script>

<div style="width: 24rem">
	<Card.Root>
		<Card.Header>
			<H3>Card title</H3>
			<P>A short description of the card.</P>
		</Card.Header>
		<Card.Content><P>Cards compose a header, content and footer slot.</P></Card.Content>
		<Card.Footer>
			<Button variant="outline">Cancel</Button>
			<Button>Save</Button>
		</Card.Footer>
	</Card.Root>
</div>
