<script lang="ts">
	import { Menu } from '#lib/primitives/menu';
</script>

<div style="display: flex; flex-wrap: wrap; align-items: center; gap: var(--gap-md)">
	<Menu.Root>
		<Menu.Trigger>Bottom start</Menu.Trigger>
		<Menu.Content label="Bottom start">
			<Menu.Item>Edit</Menu.Item>
			<Menu.Item disabled>Archive</Menu.Item>
			<Menu.Item variant="destructive">Delete</Menu.Item>
		</Menu.Content>
	</Menu.Root>
	<Menu.Root placement="bottom-end">
		<Menu.Trigger>Bottom end</Menu.Trigger>
		<Menu.Content label="Bottom end">
			<Menu.Item>Edit</Menu.Item>
			<Menu.Item disabled>Archive</Menu.Item>
			<Menu.Item variant="destructive">Delete</Menu.Item>
		</Menu.Content>
	</Menu.Root>
	<Menu.Root placement="top-start">
		<Menu.Trigger>Top start</Menu.Trigger>
		<Menu.Content label="Top start">
			<Menu.Item>Edit</Menu.Item>
			<Menu.Item disabled>Archive</Menu.Item>
			<Menu.Item variant="destructive">Delete</Menu.Item>
		</Menu.Content>
	</Menu.Root>
	<Menu.Root placement="right-start">
		<Menu.Trigger>Right start</Menu.Trigger>
		<Menu.Content label="Right start">
			<Menu.Item>Edit</Menu.Item>
			<Menu.Item disabled>Archive</Menu.Item>
			<Menu.Item variant="destructive">Delete</Menu.Item>
		</Menu.Content>
	</Menu.Root>
</div>
