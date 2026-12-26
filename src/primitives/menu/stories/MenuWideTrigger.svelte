<script lang="ts">
	import { Menu } from '#lib/primitives/menu/index';

	let args = $props();
</script>

<div class="frame wide">
	<Menu.Root {...args}>
		<Menu.Trigger>Actions</Menu.Trigger>
		<Menu.Content label="Actions">
			<Menu.Item>Edit</Menu.Item>
			<Menu.Item variant="destructive">Delete</Menu.Item>
		</Menu.Content>
	</Menu.Root>
</div>

<style>
	.frame {
		width: 12rem;
	}

	.frame > :global(button) {
		width: 100%;
	}

	.frame.wide {
		width: 24rem;
	}
</style>
