<script lang="ts">
	import Confirmation from '#lib/primitives/confirmation/Confirmation.svelte';

	import Button from '#lib/primitives/button/Button.svelte';
	import Notice from '#lib/primitives/notice/Notice.svelte';
	import { Card } from '#lib/primitives/card';
	import { H3 } from '#lib/primitives/typography';

	import type { ComponentProps } from 'svelte';

	let { onconfirm }: ComponentProps<typeof Confirmation> = $props();

	const initial = ['Legacy API', 'Old landing page'];

	let projects = $state(initial);
</script>

<div style="display: flex; flex-direction: column; gap: var(--gap-md); width: min(28rem, 90vw)">
	<Card.Root>
		<Card.Header>
			<H3>Danger zone</H3>
		</Card.Header>
		<Card.Content>
			{#each projects as project (project)}
				<div class="between">
					<span class="grow"><strong>{project}</strong></span>
					<Confirmation
						itemName={project}
						onconfirm={() => {
							projects = projects.filter((other) => other !== project);
							onconfirm?.();
						}}
					/>
				</div>
			{:else}
				<Notice>Every project is deleted.</Notice>
			{/each}
		</Card.Content>
		<Card.Footer>
			<Button
				variant="outline"
				disabled={projects.length === initial.length}
				onclick={() => (projects = initial)}
			>
				Restore projects
			</Button>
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

	.grow {
		flex: 1;
		min-inline-size: 0;
	}
</style>
