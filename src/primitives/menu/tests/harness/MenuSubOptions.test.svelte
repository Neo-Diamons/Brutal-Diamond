<script lang="ts">
	import { Menu } from '#lib/primitives/menu/index';
	import type { MenuSubTriggerProps } from '#lib/primitives/menu/MenuSubTrigger.svelte';

	let { triggerProps = {} }: { triggerProps?: MenuSubTriggerProps } = $props();
</script>

<button type="button">Outside</button>

<Menu.Root>
	<Menu.Trigger>Actions</Menu.Trigger>
	<Menu.Content label="Actions">
		<Menu.Item>First</Menu.Item>
		<Menu.Sub>
			<Menu.SubTrigger {...triggerProps}>Export</Menu.SubTrigger>
			<Menu.SubContent label="Export">
				<Menu.Item>PDF</Menu.Item>
			</Menu.SubContent>
		</Menu.Sub>
	</Menu.Content>
</Menu.Root>
