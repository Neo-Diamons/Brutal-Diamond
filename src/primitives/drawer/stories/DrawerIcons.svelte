<script lang="ts">
	import { Drawer } from '#lib/primitives/drawer/index';

	import Button from '#lib/primitives/button/Button.svelte';
	import Checkbox from '#lib/primitives/form/checkbox/Checkbox.svelte';
	import H3 from '#lib/primitives/typography/h3/H3.svelte';
	import P from '#lib/primitives/typography/p/P.svelte';

	import FunnelIcon from 'phosphor-svelte/lib/FunnelIcon';
</script>

{#snippet page()}
	<H3>Build #4821</H3>
	<P>The drawer docks to the edge of this frame.</P>
{/snippet}

<div class="stage icons">
	{@render page()}
	<div class="col">
		<Drawer.Root>
			<Drawer.Trigger variant="primary">
				<FunnelIcon weight="bold" aria-hidden="true" />Chevron
			</Drawer.Trigger>
			<Drawer.Content>
				<div class="stack">
					<Checkbox label="Failed only" />
					<Checkbox label="Hide skipped" />
				</div>
			</Drawer.Content>
		</Drawer.Root>
		<Drawer.Root>
			<Drawer.Trigger variant="primary" rotateIcon>
				<FunnelIcon weight="bold" aria-hidden="true" />Rotated
			</Drawer.Trigger>
			<Drawer.Content>
				<div class="stack">
					<P>Notify me on failures.</P>
					<Button variant="outline">Mute for 1 hour</Button>
				</div>
			</Drawer.Content>
		</Drawer.Root>
		<Drawer.Root>
			<Drawer.Trigger variant="primary" chevron={false}>
				<FunnelIcon weight="bold" aria-hidden="true" />No chevron
			</Drawer.Trigger>
			<Drawer.Content>
				<div class="stack">
					<Checkbox label="Dark mode" />
					<Checkbox label="Compact rows" checked />
				</div>
			</Drawer.Content>
		</Drawer.Root>
	</div>
</div>

<style>
	.stage {
		position: relative;
		overflow: clip;
		block-size: 24em;
		padding: var(--padding-item);
		transform: translate(0);
		border: var(--border-thin);
		border-radius: var(--radius);
	}

	.icons {
		block-size: 32em;
	}

	.col {
		position: absolute;
		inset: 0;
		display: flex;
		flex-direction: column;
		justify-content: space-evenly;
		align-items: flex-end;
		pointer-events: none;
	}

	.col > :global(.drawer) {
		position: static;
		margin: 0;
	}

	.stack {
		display: flex;
		flex-direction: column;
		gap: var(--gap-md);
	}
</style>
