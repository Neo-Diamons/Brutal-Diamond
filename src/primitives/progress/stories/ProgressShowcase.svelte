<script lang="ts">
	import Progress from '#lib/primitives/progress/Progress.svelte';

	import Button from '#lib/primitives/button/Button.svelte';
	import Notice from '#lib/primitives/notice/Notice.svelte';
	import { Card } from '#lib/primitives/card';
	import { H3 } from '#lib/primitives/typography';

	let uploaded = $state(40);
</script>

<div style="display: flex; flex-direction: column; gap: var(--gap-md); width: min(28rem, 90vw)">
	<Card.Root>
		<Card.Header>
			<H3>Publishing release</H3>
		</Card.Header>
		<Card.Content>
			<div class="stack">
				<Progress label="Uploading assets" value={uploaded} showValue />
				<Progress label="Build minutes used" value={1840} max={2000} showValue />
				{#if uploaded === 100}
					<Notice>All assets are live.</Notice>
				{:else}
					<Progress label="Warming the cache" />
				{/if}
			</div>
		</Card.Content>
		<Card.Footer>
			<Button variant="outline" onclick={() => (uploaded = 0)}>Restart</Button>
			<Button onclick={() => (uploaded = Math.min(100, uploaded + 20))} disabled={uploaded === 100}>
				Upload next file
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
