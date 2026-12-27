<script lang="ts">
	import Button from '#lib/primitives/button/Button.svelte';
	import Separator from '#lib/primitives/separator/Separator.svelte';
	import Slider from '#lib/primitives/form/slider/Slider.svelte';
	import { Card } from '#lib/primitives/card';
	import { H3 } from '#lib/primitives/typography';
	import { Caption } from '#lib/primitives/typography';

	let instances = $state(3);

	let memory = $state(4);

	const cost = $derived(instances * memory * 3);
</script>

<div style="display: flex; flex-direction: column; gap: var(--gap-md); width: min(28rem, 90vw)">
	<Card.Root>
		<Card.Header>
			<H3>Scale your app</H3>
		</Card.Header>
		<Card.Content>
			<div class="stack">
				<Slider label="Instances" min={1} max={10} showValue bind:value={instances} />
				<Slider label="Memory (GB)" min={1} max={16} showValue bind:value={memory} />
				<Separator />
				<div class="between">
					<Caption>Estimated monthly cost</Caption>
					<strong>{cost} €</strong>
				</div>
			</div>
		</Card.Content>
		<Card.Footer>
			<Button>Apply changes</Button>
		</Card.Footer>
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
