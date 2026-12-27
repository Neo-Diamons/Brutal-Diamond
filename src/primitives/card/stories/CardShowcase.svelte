<script lang="ts">
	import { primaryImage } from '#lib/testing/story/primary-image.svelte';
	import Button from '#lib/primitives/button/Button.svelte';
	import Badge from '#lib/primitives/badge/Badge.svelte';
	import Progress from '#lib/primitives/progress/Progress.svelte';
	import Avatar from '#lib/primitives/avatar/Avatar.svelte';
	import { Card } from '#lib/primitives/card';
	import { H3 } from '#lib/primitives/typography';
	import { Caption } from '#lib/primitives/typography';

	const image = primaryImage(400, 140);

	const projects = [
		{
			name: 'Checkout',
			status: 'FAILED',
			variant: 'destructive',
			progress: 72,
			owner: 'Ada Lovelace'
		},
		{ name: 'Mobile app', status: 'LIVE', variant: 'primary', progress: 45, owner: 'Grace Hopper' }
	] as const;
</script>

<div class="grid">
	{#each projects as project (project.name)}
		<Card.Root>
			<Card.Media src={image.src} alt="{project.name} preview" />
			<Card.Header>
				<div class="between">
					<H3>{project.name}</H3>
					<Badge variant={project.variant}>{project.status}</Badge>
				</div>
			</Card.Header>
			<Card.Content>
				<Progress label="Milestone" value={project.progress} showValue />
				<div class="row">
					<Avatar name={project.owner} alt="" size="sm" />
					<Caption>{project.owner}</Caption>
				</div>
			</Card.Content>
			<Card.Footer>
				<Button variant="outline">Logs</Button>
				<Button>Open</Button>
			</Card.Footer>
		</Card.Root>
	{/each}
</div>

<style>
	.grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(18rem, 100%), 1fr));
		gap: var(--gap-lg);
		width: min(42rem, 90vw);
	}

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
