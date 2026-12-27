<script lang="ts">
	import Button from '#lib/primitives/button/Button.svelte';
	import Notice from '#lib/primitives/notice/Notice.svelte';
	import { Card } from '#lib/primitives/card';
	import { P } from '#lib/primitives/typography';
	import { H3 } from '#lib/primitives/typography';

	let retried = $state(false);
</script>

<div style="display: flex; flex-direction: column; gap: var(--gap-md); width: min(28rem, 90vw)">
	<Card.Root>
		<Card.Header>
			<H3>Production</H3>
		</Card.Header>
		<Card.Content>
			<div class="stack">
				{#if retried}
					<Notice>Retry queued. Build #4822 starts in a few seconds.</Notice>
				{:else}
					<Notice variant="error">Build #4821 failed: the card service did not answer.</Notice>
				{/if}
				<P>The previous release is still serving traffic.</P>
			</div>
		</Card.Content>
		<Card.Footer>
			<Button variant="outline">View logs</Button>
			<Button onclick={() => (retried = !retried)}>
				{retried ? 'Cancel retry' : 'Retry build'}
			</Button>
		</Card.Footer>
	</Card.Root>
</div>

<style>
	.stack {
		display: flex;
		flex-direction: column;
		gap: var(--gap-md);
	}
</style>
