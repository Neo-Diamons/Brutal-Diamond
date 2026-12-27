<script lang="ts">
	import VirtualGrid from '#lib/primitives/virtual-grid/VirtualGrid.svelte';
	import { primaryImage } from '#lib/testing/story/primary-image.svelte';
	import Button from '#lib/primitives/button/Button.svelte';
	import Badge from '#lib/primitives/badge/Badge.svelte';
	import { Card } from '#lib/primitives/card';

	const image = primaryImage(400, 180);

	const kinds = ['Blog', 'Store', 'Dashboard', 'Portfolio', 'Docs'];

	const stacks = ['Svelte', 'Node', 'Static'];

	const templates = Array.from({ length: 2000 }, (_, index) => ({
		id: index,
		name: `${kinds[index % kinds.length]} ${index + 1}`,
		stack: stacks[index % stacks.length]
	}));
</script>

<div style="width: var(--virtual-grid-story-width, 56rem); max-width: 100%">
	<div style="width: 100%">
		<VirtualGrid
			label="Templates"
			viewportHeight="var(--virtual-grid-story-height, 32rem)"
			items={templates}
			columns={(width) => Math.max(1, Math.floor(width / 260))}
			size={() => 270}
			key={(template) => template.id}
		>
			{#snippet item(template)}
				<Card.Root class="template">
					<Card.Media src={image.src} alt="" />
					<Card.Content>
						<div class="between">
							<strong>{template.name}</strong>
							<Badge variant="outline">{template.stack}</Badge>
						</div>
						<Button size="sm">Use template</Button>
					</Card.Content>
				</Card.Root>
			{/snippet}
		</VirtualGrid>
	</div>
</div>

<style>
	:global(.template) {
		block-size: 100%;
	}

	:global(.template) :global(.card-media) {
		flex: 1;
		min-block-size: 0;
		--card-media-height: 100%;
	}

	:global(.template) :global(.card-content) {
		flex: none;
	}

	.between {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--gap-md);
	}
</style>
