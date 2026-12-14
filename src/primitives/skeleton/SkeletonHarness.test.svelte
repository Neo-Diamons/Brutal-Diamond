<script lang="ts">
	import { Button } from '../button';
	import { Card } from '../card';
	import { H3, P } from '../typography';
	import { skeleton } from './Skeleton.svelte';

	let { loading = true }: { loading?: boolean } = $props();
</script>

<Card.Root>
	<Card.Header><H3 data-testid="title" {@attach skeleton(loading)}>Weekly report</H3></Card.Header>
	<Card.Content><P data-testid="text" {@attach skeleton(loading)}>Traffic grew.</P></Card.Content>
	<Card.Footer>
		<Button data-testid="content" {@attach skeleton(loading)}>Save</Button>
		<Button variant="outline" data-testid="second" {@attach skeleton(loading)}>Dismiss</Button>
	</Card.Footer>
</Card.Root>
