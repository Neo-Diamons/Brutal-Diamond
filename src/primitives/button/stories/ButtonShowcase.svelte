<script lang="ts">
	import Button from '#lib/primitives/button/Button.svelte';
	import Spinner from '#lib/primitives/spinner/Spinner.svelte';
	import { Card } from '#lib/primitives/card';
	import { P } from '#lib/primitives/typography';
	import { H3 } from '#lib/primitives/typography';
	import CheckIcon from 'phosphor-svelte/lib/CheckIcon';
	import LinkIcon from 'phosphor-svelte/lib/LinkIcon';
	import RocketLaunchIcon from 'phosphor-svelte/lib/RocketLaunchIcon';
	import StarIcon from 'phosphor-svelte/lib/StarIcon';

	let starred = $state(false);

	let status = $state<'idle' | 'running' | 'done'>('idle');

	function deploy(): void {
		status = 'running';
		setTimeout(() => status === 'running' && (status = 'done'), 1500);
	}
</script>

<div style="display: flex; flex-direction: column; gap: var(--gap-md); width: min(28rem, 90vw)">
	<Card.Root>
		<Card.Header>
			<div class="between">
				<H3>Release v2.4.0</H3>
				<Button icon size="sm" variant="outline" aria-label="Copy release link">
					<LinkIcon weight="bold" aria-hidden="true" />
				</Button>
			</div>
		</Card.Header>
		<Card.Content>
			<P>12 commits are ready to ship to production.</P>
			<div class="row">
				<Button
					size="sm"
					variant="ghost"
					aria-pressed={starred}
					onclick={() => (starred = !starred)}
				>
					<StarIcon weight={starred ? 'fill' : 'bold'} aria-hidden="true" />{starred
						? 'Watching'
						: 'Watch'}
				</Button>
				<Button size="sm" variant="link" href="#changelog">Read the changelog</Button>
			</div>
		</Card.Content>
		<Card.Footer>
			<Button variant="outline" onclick={() => (status = 'idle')} disabled={status === 'idle'}>
				Cancel
			</Button>
			<Button onclick={deploy} disabled={status !== 'idle'}>
				{#if status === 'running'}
					<Spinner size="sm" />Deploying
				{:else if status === 'done'}
					<CheckIcon weight="bold" aria-hidden="true" />Deployed
				{:else}
					<RocketLaunchIcon weight="bold" aria-hidden="true" />Deploy
				{/if}
			</Button>
		</Card.Footer>
	</Card.Root>
</div>

<style>
	.row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--gap-md);
	}

	.between {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--gap-md);
	}
</style>
