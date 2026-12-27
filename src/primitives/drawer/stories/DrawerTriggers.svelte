<script lang="ts">
	import { Drawer } from '#lib/primitives/drawer/index';

	import Button from '#lib/primitives/button/Button.svelte';
	import Checkbox from '#lib/primitives/form/checkbox/Checkbox.svelte';
	import H3 from '#lib/primitives/typography/h3/H3.svelte';
	import P from '#lib/primitives/typography/p/P.svelte';
</script>

{#snippet page()}
	<H3>Build #4821</H3>
	<P>The drawer docks to the edge of this frame.</P>
{/snippet}

<div class="stage variants">
	{@render page()}
	<div class="row">
		<Drawer.Root orientation="bottom">
			<Drawer.Trigger variant="primary">Deploy</Drawer.Trigger>
			<Drawer.Content>
				<div class="stack">
					<P>Ship to production.</P>
					<Button>Deploy now</Button>
				</div>
			</Drawer.Content>
		</Drawer.Root>
		<Drawer.Root orientation="bottom">
			<Drawer.Trigger variant="secondary">Notes</Drawer.Trigger>
			<Drawer.Content><P>2 flaky tests retried.</P></Drawer.Content>
		</Drawer.Root>
		<Drawer.Root orientation="bottom">
			<Drawer.Trigger variant="outline">Filters</Drawer.Trigger>
			<Drawer.Content>
				<div class="stack">
					<Checkbox label="Failed only" />
					<Checkbox label="Hide skipped" />
				</div>
			</Drawer.Content>
		</Drawer.Root>
		<Drawer.Root orientation="bottom">
			<Drawer.Trigger variant="destructive">Delete</Drawer.Trigger>
			<Drawer.Content>
				<div class="stack">
					<P>Remove this build.</P>
					<Button variant="destructive">Delete build</Button>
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

	.variants {
		display: flex;
		flex-direction: column;
		block-size: auto;
		min-block-size: 16em;
	}

	.row {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-evenly;
		align-items: flex-end;
		gap: var(--gap-md);
		margin-block: auto calc(-1 * var(--space-5));
		margin-inline: calc(-1 * var(--space-7));
		padding-inline: var(--space-7);
		pointer-events: none;
	}

	.row > :global(.drawer) {
		position: static;
		margin: 0;
	}

	.stack {
		display: flex;
		flex-direction: column;
		gap: var(--gap-md);
	}
</style>
