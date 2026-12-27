<script lang="ts">
	import { Card } from '#lib/primitives/card';

	import Button from '#lib/primitives/button/Button.svelte';
	import P from '#lib/primitives/typography/p/P.svelte';
</script>

<div style="width: 24rem">
	<Card.Root>
		<Card.Content>
			<P>Buttons share the footer 50/50, flush with the card edges.</P>
		</Card.Content>
		<Card.Footer flush>
			<Button variant="outline">Cancel</Button>
			<Button>Save</Button>
		</Card.Footer>
	</Card.Root>
</div>
