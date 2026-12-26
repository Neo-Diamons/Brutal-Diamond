<script lang="ts">
	import {
		Drawer,
		type DrawerContentProps,
		type DrawerRootProps,
		type DrawerTriggerProps
	} from '#lib/primitives/drawer/index';

	let {
		open = $bindable(false),
		root = {},
		trigger = {},
		content = {}
	}: {
		open?: boolean;
		root?: Omit<DrawerRootProps, 'open' | 'children'>;
		trigger?: Omit<DrawerTriggerProps, 'children'>;
		content?: Omit<DrawerContentProps, 'children'>;
	} = $props();
</script>

<Drawer.Root {...root} bind:open>
	<Drawer.Trigger {...trigger}>Tab</Drawer.Trigger>
	<Drawer.Content {...content}><button type="button">Inside</button></Drawer.Content>
</Drawer.Root>
<output data-testid="state">{open}</output>
