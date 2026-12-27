<script lang="ts">
	import Switch from '#lib/primitives/form/switch/Switch.svelte';

	import Badge from '#lib/primitives/badge/Badge.svelte';
	import Separator from '#lib/primitives/separator/Separator.svelte';
	import { Card } from '#lib/primitives/card';
	import { H3 } from '#lib/primitives/typography';

	let paused = $state(false);
</script>

<div style="display: flex; flex-direction: column; gap: var(--gap-md); width: min(28rem, 90vw)">
	<Card.Root>
		<Card.Header>
			<div class="between">
				<H3>Notifications</H3>
				<Badge variant={paused ? 'secondary' : 'primary'}>{paused ? 'MUTED' : 'ACTIVE'}</Badge>
			</div>
		</Card.Header>
		<Card.Content>
			<div class="stack">
				<Switch label="Pause everything" bind:checked={paused} />
				<Separator />
				<Switch label="Failed deploys" checked disabled={paused} />
				<Switch label="Review requests" checked disabled={paused} />
				<Switch label="Weekly digest" disabled={paused} />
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
</style>
