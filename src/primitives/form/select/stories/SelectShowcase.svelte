<script lang="ts">
	import Badge from '#lib/primitives/badge/Badge.svelte';
	import Button from '#lib/primitives/button/Button.svelte';
	import { Card } from '#lib/primitives/card';
	import Input from '#lib/primitives/form/input/Input.svelte';
	import { Select } from '#lib/primitives/form/select';
	import { H3 } from '#lib/primitives/typography';

	const projects = [
		{ team: 'Web', names: ['Checkout redesign', 'Marketing site'] },
		{ team: 'Mobile', names: ['iOS app', 'Android app'] },
		{ team: 'Platform', names: ['Public API', 'Build pipeline'] }
	];

	const labels = [
		{ category: 'Type', names: ['Bug', 'Feature', 'Chore'] },
		{ category: 'Area', names: ['Accounts', 'Billing', 'Search'] }
	];

	const priorities = [
		{ value: 'low', name: 'Low', variant: 'outline' },
		{ value: 'high', name: 'High', variant: 'secondary' },
		{ value: 'urgent', name: 'Urgent', variant: 'destructive' }
	] as const;

	let project = $state('Checkout redesign');

	let chosen = $state(['Bug', 'Billing']);

	let priority = $state('high');
</script>

<div style="width: 26rem; max-width: 100%">
	<Card.Root>
		<Card.Header>
			<H3>New task</H3>
		</Card.Header>
		<Card.Content>
			<div class="stack">
				<Input label="Title" placeholder="Fix the login redirect" />
				<Select.Root label="Project" bind:value={project}>
					<Select.Trigger />
					<Select.Content>
						{#each projects as group (group.team)}
							<Select.Group label={group.team}>
								{#each group.names as name (name)}
									<Select.Item value={name}>{name}</Select.Item>
								{/each}
							</Select.Group>
						{/each}
					</Select.Content>
				</Select.Root>
				<Select.Root label="Labels" multiple bind:value={chosen}>
					<Select.Trigger placeholder="Add labels" />
					<Select.Content>
						{#each labels as group (group.category)}
							<Select.Group label={group.category}>
								{#each group.names as name (name)}
									<Select.Item value={name}>{name}</Select.Item>
								{/each}
							</Select.Group>
						{/each}
					</Select.Content>
				</Select.Root>
				<Select.Root label="Priority" bind:value={priority}>
					<Select.Trigger>
						{#snippet children({ value, label })}
							{#each priorities as option (option.value)}
								{#if option.value === value}
									<Badge variant={option.variant}>{label}</Badge>
								{/if}
							{/each}
						{/snippet}
					</Select.Trigger>
					<Select.Content>
						{#each priorities as option (option.value)}
							<Select.Item value={option.value} label={option.name}>
								<Badge variant={option.variant}>{option.name}</Badge>
							</Select.Item>
						{/each}
					</Select.Content>
				</Select.Root>
			</div>
		</Card.Content>
		<Card.Footer>
			<Button variant="outline">Cancel</Button>
			<Button>Create task</Button>
		</Card.Footer>
	</Card.Root>
</div>

<style>
	.stack {
		--select-max-width: 100%;

		display: flex;
		flex-direction: column;
		gap: var(--form-gap);
	}
</style>
