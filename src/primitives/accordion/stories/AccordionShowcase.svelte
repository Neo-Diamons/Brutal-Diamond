<script lang="ts">
	import Button from '#lib/primitives/button/Button.svelte';
	import Badge from '#lib/primitives/badge/Badge.svelte';
	import Accordion from '#lib/primitives/accordion/AccordionRoot.svelte';
	import AccordionItem from '#lib/primitives/accordion/AccordionItem.svelte';
	import { Card } from '#lib/primitives/card';
	import { P } from '#lib/primitives/typography';
	import { H3 } from '#lib/primitives/typography';

	const steps = [
		{
			title: 'Install dependencies',
			status: 'OK',
			variant: 'outline',
			log: '412 packages in 9 s.'
		},
		{
			title: 'Run tests',
			status: 'FAILED',
			variant: 'destructive',
			log: 'checkout.test: expected 200, received 402.'
		},
		{ title: 'Deploy', status: 'SKIPPED', variant: 'secondary', log: '' }
	] as const;
</script>

<div style="display: flex; flex-direction: column; gap: var(--gap-md); width: min(34rem, 90vw)">
	<Card.Root>
		<Card.Header>
			<div class="between">
				<H3>Pipeline #4821</H3>
				<Badge variant="destructive">1 error</Badge>
			</div>
		</Card.Header>
		<Card.Content>
			<Accordion multiple>
				{#each steps as step (step.title)}
					<AccordionItem
						title={step.title}
						open={step.status === 'FAILED'}
						disabled={step.status === 'SKIPPED'}
					>
						{#snippet aside()}<Badge variant={step.variant}>{step.status}</Badge>{/snippet}
						<div class="log">
							<P>{step.log}</P>
							{#if step.status === 'FAILED'}
								<Button size="sm">Retry from here</Button>
							{/if}
						</div>
					</AccordionItem>
				{/each}
			</Accordion>
		</Card.Content>
	</Card.Root>
</div>

<style>
	.log {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--gap-md);
	}

	.between {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--gap-md);
	}
</style>
