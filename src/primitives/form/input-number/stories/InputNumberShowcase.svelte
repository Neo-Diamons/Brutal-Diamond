<script lang="ts">
	import Button from '#lib/primitives/button/Button.svelte';
	import Separator from '#lib/primitives/separator/Separator.svelte';
	import InputNumber from '#lib/primitives/form/input-number/InputNumber.svelte';
	import { Card } from '#lib/primitives/card';
	import { H3 } from '#lib/primitives/typography';
	import { Caption } from '#lib/primitives/typography';

	let seats = $state<number | null>(5);

	let price = $state<number | null>(12);

	let discount = $state<number | null>(10);

	const total = $derived(((seats ?? 0) * (price ?? 0) * (1 - (discount ?? 0) / 100)).toFixed(2));
</script>

<div style="display: flex; flex-direction: column; gap: var(--gap-md); width: min(24rem, 90vw)">
	<Card.Root>
		<Card.Header>
			<H3>New invoice</H3>
		</Card.Header>
		<Card.Content>
			<div class="stack">
				<InputNumber id="invoice-seats" label="Seats" min={1} max={50} bind:value={seats} />
				<InputNumber
					id="invoice-price"
					label="Price per seat"
					suffix="€"
					min={0}
					decimals={2}
					bind:value={price}
				/>
				<InputNumber
					id="invoice-discount"
					label="Discount"
					suffix="%"
					slider
					min={0}
					max={50}
					bind:value={discount}
				/>
				<Separator />
				<div class="between">
					<Caption>Total</Caption>
					<strong>{total} €</strong>
				</div>
			</div>
		</Card.Content>
		<Card.Footer>
			<Button>Send invoice</Button>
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
