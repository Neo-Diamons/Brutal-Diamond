<script lang="ts">
	import Accordion from '#lib/primitives/accordion/AccordionRoot.svelte';
	import AccordionItem from '#lib/primitives/accordion/AccordionItem.svelte';

	import Button from '#lib/primitives/button/Button.svelte';

	import type { ComponentProps } from 'svelte';

	let args: ComponentProps<typeof Accordion> = $props();

	let accordion: Accordion | undefined = $state();

	type Status = 'OK' | 'WARN' | 'FAILED' | 'SKIPPED';
	type Step = { title: string; status: Status; duration: string; log: string };

	const steps: Step[] = [
		{
			title: '1. Validate request',
			status: 'OK',
			duration: '3 ms',
			log: 'POST /api/orders\nbody: 4 items, total 129.90 EUR\nschema: valid'
		},
		{
			title: '2. Load customer',
			status: 'OK',
			duration: '18 ms',
			log: 'SELECT * FROM customers WHERE id = 4821\n1 row (cache miss)'
		},
		{
			title: '3. Check stock',
			status: 'WARN',
			duration: '42 ms',
			log: 'sku A-1042: 2 requested, 2 available\nsku B-0007: 1 requested, 1 available\nwarning: low stock on B-0007'
		},
		{
			title: '4. Charge card',
			status: 'FAILED',
			duration: '1204 ms',
			log: 'POST https://payments.example.com/v1/charges\n<- 402 card_declined (insufficient_funds)\nretry 3/3 failed, giving up'
		},
		{
			title: '5. Send confirmation email',
			status: 'SKIPPED',
			duration: '-',
			log: 'skipped: previous step failed'
		}
	];
</script>

<div class="stage">
	<div class="actions">
		<Button variant="outline" onclick={() => accordion?.expandAll()}>Expand all</Button>
		<Button variant="outline" onclick={() => accordion?.collapseAll()}>Collapse all</Button>
	</div>
	<Accordion bind:this={accordion} {...args}>
		{#each steps as step (step.title)}
			<AccordionItem title={step.title}>
				<pre class="log">{step.log}</pre>
			</AccordionItem>
		{/each}
	</Accordion>
</div>

<style>
	.stage {
		width: 32rem;
		max-width: 100%;
	}

	.actions {
		display: flex;
		gap: var(--gap-sm);
		margin-bottom: var(--gap-md);
	}

	.log {
		margin: 0;
		font-family: ui-monospace, monospace;
		font-size: var(--font-size-sm);
		white-space: pre-wrap;
		overflow-x: auto;
	}
</style>
