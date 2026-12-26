<script lang="ts">
	import { Menu } from '#lib/primitives/menu/index';
	import type { MenuPlacement } from '#lib/primitives/menu/context';

	let {
		onselect,
		placement = 'bottom-start',
		open = $bindable(false),
		wide = false
	}: {
		onselect?: (name: string) => void;
		placement?: MenuPlacement;
		open?: boolean;
		wide?: boolean;
	} = $props();
</script>

<button type="button">Before</button>
<Menu.Root bind:open {placement}>
	<Menu.Trigger style={wide ? 'width: 100%' : undefined}>Actions</Menu.Trigger>
	<Menu.Content label="Actions">
		<Menu.Item onselect={() => onselect?.('Edit')}>Edit</Menu.Item>
		<Menu.Item disabled onselect={() => onselect?.('Archive')}>Archive</Menu.Item>
		<Menu.Group label="Danger">
			<Menu.Item onselect={() => onselect?.('Duplicate')}>Duplicate</Menu.Item>
			<Menu.Item variant="destructive" onselect={() => onselect?.('Delete')}>Delete</Menu.Item>
		</Menu.Group>
	</Menu.Content>
</Menu.Root>
<button type="button">After</button>
