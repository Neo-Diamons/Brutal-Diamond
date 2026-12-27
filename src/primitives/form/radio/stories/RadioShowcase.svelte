<script lang="ts">
	import { Radio } from '#lib/primitives/form/radio';

	import Button from '#lib/primitives/button/Button.svelte';
	import Badge from '#lib/primitives/badge/Badge.svelte';
	import { Card } from '#lib/primitives/card';
	import { H3 } from '#lib/primitives/typography';

	const plans = [
		{ id: 'hobby', name: 'Hobby', price: 0 },
		{ id: 'pro', name: 'Pro', price: 12 },
		{ id: 'team', name: 'Team', price: 40 }
	];

	let plan = $state('pro');

	const chosen = $derived(plans.find((option) => option.id === plan));
</script>

<div style="display: flex; flex-direction: column; gap: var(--gap-md); width: min(28rem, 90vw)">
	<Card.Root>
		<Card.Header>
			<div class="between">
				<H3>Choose your plan</H3>
				<Badge variant="outline">{chosen?.price} €</Badge>
			</div>
		</Card.Header>
		<Card.Content>
			<Radio.Root label="Plan" name="showcase-plan" bind:value={plan}>
				{#each plans as option (option.id)}
					<Radio.Item value={option.id} label="{option.name}, {option.price} € a month" />
				{/each}
			</Radio.Root>
		</Card.Content>
		<Card.Footer>
			<Button>Continue with {chosen?.name}</Button>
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
</style>
