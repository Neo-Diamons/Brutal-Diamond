<script lang="ts">
	import { Drawer } from '#lib/primitives/drawer';
	import Sheet from '#lib/primitives/sheet/Sheet.svelte';

	let { open = $bindable(true) }: { open?: boolean } = $props();
</script>

<Sheet label="Filters" bind:open>
	<Drawer.Root open>
		<Drawer.Trigger>More</Drawer.Trigger>
		<Drawer.Content><p>Details</p></Drawer.Content>
	</Drawer.Root>
</Sheet>
<p data-testid="open">{open}</p>
