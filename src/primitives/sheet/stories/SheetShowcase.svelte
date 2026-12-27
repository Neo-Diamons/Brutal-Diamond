<script lang="ts">
	import Sheet from '#lib/primitives/sheet/Sheet.svelte';

	import { Card } from '#lib/primitives/card';
	import Badge from '#lib/primitives/badge/Badge.svelte';
	import Button from '#lib/primitives/button/Button.svelte';
	import Notice from '#lib/primitives/notice/Notice.svelte';
	import Separator from '#lib/primitives/separator/Separator.svelte';
	import { H3, P } from '#lib/primitives/typography';

	import XIcon from 'phosphor-svelte/lib/XIcon';
	import ShoppingCartIcon from 'phosphor-svelte/lib/ShoppingCartIcon';
	import TrashIcon from 'phosphor-svelte/lib/TrashIcon';

	let open = $state(false);

	let items = $state([
		{ name: 'Pro seat, monthly', price: 12 },
		{ name: 'Extra build minutes', price: 8 }
	]);

	let removed = $state<typeof items>([]);

	const total = $derived(items.reduce((sum, item) => sum + item.price, 0));

	function addSeat(): void {
		items = [...items, { name: 'Pro seat, monthly', price: 12 }];
		open = true;
	}

	function remove(index: number): void {
		removed.push(...items.splice(index, 1));
	}

	function restore(): void {
		const item = removed.pop();
		if (item) items.push(item);
	}
</script>

<div class="stage">
	<div class="product">
		<Card.Root>
			<Card.Header>
				<div class="between">
					<H3>Pro plan</H3>
					<Badge>POPULAR</Badge>
				</div>
			</Card.Header>
			<Card.Content>
				<P>Unlimited previews, 2,000 build minutes and priority support.</P>
			</Card.Content>
			<Card.Footer>
				<Button variant="outline" onclick={() => (open = true)}>
					<ShoppingCartIcon weight="bold" aria-hidden="true" />Cart ({items.length})
				</Button>
				<Button onclick={addSeat}>Add a seat</Button>
			</Card.Footer>
		</Card.Root>
	</div>
	<Sheet label="Your cart" bind:open>
		<div class="content">
			<div class="between">
				<H3>Your cart</H3>
				<Button variant="outline" icon aria-label="Close cart" onclick={() => (open = false)}>
					<XIcon weight="bold" aria-hidden="true" />
				</Button>
			</div>
			{#each items as item, index (index)}
				<div class="between">
					<span class="grow">{item.name}</span>
					<strong>{item.price} €</strong>
					<Button
						size="sm"
						variant="ghost"
						icon
						aria-label="Remove {item.name}"
						onclick={() => remove(index)}
					>
						<TrashIcon weight="bold" aria-hidden="true" />
					</Button>
				</div>
			{:else}
				<Notice>Your cart is empty.</Notice>
			{/each}
			{#if removed.length > 0}
				<Button size="sm" variant="outline" onclick={restore}>Undo remove</Button>
			{/if}
			<Separator />
			<Button disabled={items.length === 0}>Pay {total} €</Button>
		</div>
	</Sheet>
</div>

<style>
	.product {
		inline-size: min(24rem, 100%);
	}

	.stage {
		position: relative;
		display: flex;
		align-items: center;
		justify-content: center;
		inline-size: 34rem;
		max-inline-size: 100%;
		block-size: 26rem;
	}

	.content {
		display: flex;
		flex-direction: column;
		gap: var(--gap-md);
		inline-size: min(32rem, 100%);
		margin-inline: auto;
		padding: var(--space-6);
	}

	.between {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--gap-md);
	}

	.grow {
		flex: 1;
		min-inline-size: 0;
	}
</style>
