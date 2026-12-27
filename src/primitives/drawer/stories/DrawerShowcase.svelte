<script lang="ts">
	import Badge from '#lib/primitives/badge/Badge.svelte';
	import Button from '#lib/primitives/button/Button.svelte';
	import Switch from '#lib/primitives/form/switch/Switch.svelte';
	import { Drawer } from '#lib/primitives/drawer';
	import { List } from '#lib/primitives/list';
	import { H3 } from '#lib/primitives/typography';

	const steps = [
		{ name: 'Install dependencies', duration: '9 s', failed: false },
		{ name: 'Build the app', duration: '41 s', failed: false },
		{ name: 'Run payment tests', duration: '12 s', failed: true }
	];

	let failedOnly = $state(false);

	let durations = $state(true);

	const shown = $derived(steps.filter((step) => !failedOnly || step.failed));
</script>

<div class="stage">
	<div class="log">
		<div class="title">
			<H3>Build #4821</H3>
			<Badge variant="destructive">FAILED</Badge>
		</div>
		<List.Root variant="secondary">
			{#each shown as step (step.name)}
				<List.Item
					badge={step.failed ? 'FAIL' : 'OK'}
					description={durations ? step.duration : undefined}
				>
					{step.name}
				</List.Item>
			{/each}
		</List.Root>
	</div>
	<Drawer.Root>
		<Drawer.Trigger>Filters</Drawer.Trigger>
		<Drawer.Content>
			<div class="filters">
				<Switch label="Failed only" bind:checked={failedOnly} />
				<Switch label="Durations" bind:checked={durations} />
				<Button
					size="sm"
					variant="outline"
					onclick={() => ((failedOnly = false), (durations = true))}
				>
					Reset
				</Button>
			</div>
		</Drawer.Content>
	</Drawer.Root>
</div>

<style>
	.stage {
		position: relative;
		overflow: clip;
		inline-size: min(34rem, 90vw);
		block-size: 22rem;
		padding: var(--space-6);
		transform: translate(0);
		border: var(--border-thin);
		border-radius: var(--radius);
	}

	.log {
		display: flex;
		flex-direction: column;
		gap: var(--gap-md);
		margin-inline-end: 3.5rem;
	}

	.title {
		display: flex;
		align-items: center;
		gap: var(--gap-md);
	}

	.filters {
		display: flex;
		flex-direction: column;
		gap: var(--gap-md);
		padding: var(--space-5);
	}
</style>
