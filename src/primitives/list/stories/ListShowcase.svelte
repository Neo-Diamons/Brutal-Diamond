<script lang="ts">
	import { List } from '#lib/primitives/list';

	import Button from '#lib/primitives/button/Button.svelte';
	import { Card } from '#lib/primitives/card';
	import { H3 } from '#lib/primitives/typography';

	const folders = [
		{ name: 'Mentions', count: '3', text: 'Ada asked for your review' },
		{ name: 'Deployments', count: '12', text: 'Production is up to date' },
		{ name: 'Alerts', count: '1', text: 'Latency above 400 ms' }
	];

	let current = $state('Mentions');
</script>

<div style="display: flex; flex-direction: column; gap: var(--gap-md); width: min(24rem, 90vw)">
	<Card.Root>
		<Card.Header>
			<div class="between">
				<H3>Inbox</H3>
				<Button size="sm" variant="outline">Mark all read</Button>
			</div>
		</Card.Header>
		<Card.Content>
			<List.Root>
				{#each folders as folder (folder.name)}
					<List.Item
						badge={folder.count}
						description={folder.text}
						active={current === folder.name}
						onclick={() => (current = folder.name)}
					>
						{folder.name}
					</List.Item>
				{/each}
				<List.Item description="Upgrade to unlock" disabled>Archive</List.Item>
			</List.Root>
		</Card.Content>
	</Card.Root>
</div>

<style>
	.between {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--gap-md);
	}
</style>
