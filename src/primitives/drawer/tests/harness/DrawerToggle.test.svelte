<script lang="ts">
	import { Drawer } from '#lib/primitives/drawer/index';
	import DrawerProbe from './DrawerProbe.test.svelte';

	let { disabled = false }: { disabled?: boolean } = $props();
	let open = $state(false);
</script>

<Drawer.Root {disabled} bind:open>
	<DrawerProbe />
</Drawer.Root>
<output data-testid="state">{open}</output>
