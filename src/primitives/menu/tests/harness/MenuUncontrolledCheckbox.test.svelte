<script lang="ts">
	import { Menu } from '#lib/primitives/menu/index';

	let { open = true }: { open?: boolean } = $props();
</script>

<Menu.Root {open}>
	<Menu.Trigger>Actions</Menu.Trigger>
	<Menu.Content label="Actions">
		<Menu.CheckboxItem>Grid</Menu.CheckboxItem>
	</Menu.Content>
</Menu.Root>
