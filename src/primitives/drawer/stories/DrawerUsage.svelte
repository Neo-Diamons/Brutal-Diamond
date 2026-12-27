<script lang="ts">
	import DrawerRoot from '#lib/primitives/drawer/DrawerRoot.svelte';
	import { Drawer } from '#lib/primitives/drawer/index';

	import Button from '#lib/primitives/button/Button.svelte';
	import Checkbox from '#lib/primitives/form/checkbox/Checkbox.svelte';
	import H3 from '#lib/primitives/typography/h3/H3.svelte';
	import P from '#lib/primitives/typography/p/P.svelte';

	import type { ComponentProps } from 'svelte';

	let args: ComponentProps<typeof DrawerRoot> = $props();
</script>

{#snippet page()}
	<H3>Build #4821</H3>
	<P>The drawer docks to the edge of this frame.</P>
{/snippet}

{#snippet filters()}
	<div class="stack">
		<Checkbox label="Failed steps only" />
		<Checkbox label="Hide skipped" />
		<Checkbox label="Show durations" checked />
		<Button variant="outline">Reset</Button>
	</div>
{/snippet}

<div class="stage">
	{@render page()}
	<Drawer.Root {...args}>
		<Drawer.Trigger>Filters</Drawer.Trigger>
		<Drawer.Content>{@render filters()}</Drawer.Content>
	</Drawer.Root>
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

	.stack {
		display: flex;
		flex-direction: column;
		gap: var(--gap-md);
	}
</style>
