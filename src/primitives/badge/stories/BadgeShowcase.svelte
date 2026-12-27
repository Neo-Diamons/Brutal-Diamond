<script lang="ts">
	import Badge from '#lib/primitives/badge/Badge.svelte';

	import { Card } from '#lib/primitives/card';
	import { H3 } from '#lib/primitives/typography';

	const builds = [
		{ id: 4821, branch: 'checkout-redesign', status: 'FAILED', variant: 'destructive' },
		{ id: 4820, branch: 'main', status: 'LIVE', variant: 'primary' },
		{ id: 4819, branch: 'login-fixes', status: 'QUEUED', variant: 'secondary' },
		{ id: 4818, branch: 'docs', status: 'SKIPPED', variant: 'outline' }
	] as const;
</script>

<div style="display: flex; flex-direction: column; gap: var(--gap-md); width: min(28rem, 90vw)">
	<Card.Root>
		<Card.Header>
			<div class="between">
				<H3>Recent builds</H3>
				<Badge variant="outline">{builds.length} today</Badge>
			</div>
		</Card.Header>
		<Card.Content>
			<div class="stack">
				{#each builds as build (build.id)}
					<div class="between">
						<span class="grow">#{build.id} {build.branch}</span>
						<Badge variant={build.variant}>{build.status}</Badge>
					</div>
				{/each}
			</div>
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

	.stack {
		display: flex;
		flex-direction: column;
		gap: var(--gap-md);
	}

	.grow {
		flex: 1;
		min-inline-size: 0;
	}
</style>
