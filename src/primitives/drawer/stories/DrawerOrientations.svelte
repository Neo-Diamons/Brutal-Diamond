<script lang="ts">
	import { Drawer } from '#lib/primitives/drawer';

	import { P } from '#lib/primitives/typography';
</script>

<div class="grid">
	{#each ['left', 'right', 'top', 'bottom'] as const as orientation (orientation)}
		<div class="stage">
			<Drawer.Root {orientation}>
				<Drawer.Trigger>{orientation}</Drawer.Trigger>
				<Drawer.Content><P>Docked {orientation}.</P></Drawer.Content>
			</Drawer.Root>
		</div>
	{/each}
</div>

<style>
	.grid {
		display: grid;
		grid-template-columns: repeat(2, 16rem);
		gap: var(--gap-lg);
	}

	.stage {
		position: relative;
		overflow: clip;
		block-size: 16em;
		transform: translate(0);
		border: var(--border-thin);
		border-radius: var(--radius);
	}
</style>
