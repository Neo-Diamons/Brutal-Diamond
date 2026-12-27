<script lang="ts">
	import Spinner from '#lib/primitives/spinner/Spinner.svelte';

	import Badge from '#lib/primitives/badge/Badge.svelte';
	import Button from '#lib/primitives/button/Button.svelte';
	import { Card } from '#lib/primitives/card';
	import { Caption, H3 } from '#lib/primitives/typography';

	import CheckCircleIcon from 'phosphor-svelte/lib/CheckCircleIcon';
	import CircleDashedIcon from 'phosphor-svelte/lib/CircleDashedIcon';
	import GlobeIcon from 'phosphor-svelte/lib/GlobeIcon';

	const steps = ['Install dependencies', 'Build the app', 'Run tests', 'Publish'];

	let done = $state(0);

	const running = $derived(done < steps.length);

	$effect(() => {
		const next = done + 1;
		if (next > steps.length) return;
		const timer = setTimeout(() => (done = next), 1500);
		return () => clearTimeout(timer);
	});
</script>

<div class="frame">
	<Card.Root>
		<Card.Header>
			<div class="between">
				<H3>Deploy v2.4.0</H3>
				<Badge variant={running ? 'outline' : 'primary'}>{running ? 'RUNNING' : 'LIVE'}</Badge>
			</div>
		</Card.Header>
		<Card.Content>
			<div class="stack">
				<div class="preview">
					{#if running}
						<Spinner size="lg" showLabel messages={{ label: 'Building the preview' }} />
					{:else}
						<GlobeIcon size="3rem" aria-hidden="true" />
						<strong>Your site is live</strong>
						<Caption>example.com</Caption>
					{/if}
				</div>
				<ul>
					{#each steps as step, index (step)}
						<li class="row">
							{#if index < done}
								<CheckCircleIcon weight="fill" aria-label="Done" />
							{:else if index === done}
								<Spinner size="sm" messages={{ label: `Running: ${step}` }} />
							{:else}
								<CircleDashedIcon aria-label="Waiting" />
							{/if}
							{step}
						</li>
					{/each}
				</ul>
			</div>
		</Card.Content>
		<Card.Footer>
			<Button disabled={running} onclick={() => (done = 0)}>
				{#if running}<Spinner size="sm" messages={{ label: 'Deploying' }} />{/if}
				{running ? 'Deploying' : 'Deploy again'}
			</Button>
		</Card.Footer>
	</Card.Root>
</div>

<style>
	.frame {
		width: min(26rem, 90vw);
	}

	.stack,
	ul {
		display: flex;
		flex-direction: column;
		gap: var(--gap-md);
	}

	ul {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.preview {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: var(--gap-sm);
		block-size: 9rem;
		border: var(--border-thin);
		border-radius: var(--radius);
	}

	.between,
	.row {
		display: flex;
		align-items: center;
		gap: var(--gap-sm);
	}

	.between {
		justify-content: space-between;
	}
</style>
