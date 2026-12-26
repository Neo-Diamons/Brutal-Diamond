<script lang="ts">
	import type { ComponentProps } from 'svelte';
	import { Menu } from '#lib/primitives/menu/index';

	let {
		triggerProps = {},
		contentProps = {},
		itemProps = {},
		open = $bindable(false)
	}: {
		triggerProps?: Partial<ComponentProps<typeof Menu.Trigger>>;
		contentProps?: Partial<ComponentProps<typeof Menu.Content>>;
		itemProps?: Partial<ComponentProps<typeof Menu.Item>>;
		open?: boolean;
	} = $props();
</script>

<Menu.Root bind:open>
	<Menu.Trigger {...triggerProps}>Actions</Menu.Trigger>
	<Menu.Content label="Actions" {...contentProps}>
		<Menu.Item {...itemProps}>Edit</Menu.Item>
		<Menu.Item>Duplicate</Menu.Item>
	</Menu.Content>
</Menu.Root>
