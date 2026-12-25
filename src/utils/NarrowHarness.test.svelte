<script lang="ts">
	import { Card } from '#lib/primitives/card';

	import Deep from './NarrowDeep.test.svelte';

	let { width = '20rem', nested = false }: { width?: string; nested?: boolean } = $props();
</script>

<div style:width>
	<Card.Root>
		<Card.Content>
			<div><div><Deep /></div></div>
			{#if nested}
				<div style="width: 50rem">
					<Card.Root>
						<Card.Content><Deep /></Card.Content>
					</Card.Root>
				</div>
			{/if}
		</Card.Content>
	</Card.Root>
</div>
