<script lang="ts">
	import { Menu } from '#lib/primitives/menu/index';

	import ArrowClockwiseIcon from 'phosphor-svelte/lib/ArrowClockwiseIcon';
	import ArrowCounterClockwiseIcon from 'phosphor-svelte/lib/ArrowCounterClockwiseIcon';
	import PencilSimpleIcon from 'phosphor-svelte/lib/PencilSimpleIcon';
	import TrashIcon from 'phosphor-svelte/lib/TrashIcon';

	let args = $props();
</script>

<div class="frame">
	<Menu.Root {...args}>
		<Menu.Trigger>
			<PencilSimpleIcon weight="bold" aria-hidden="true" />
			Edit
		</Menu.Trigger>
		<Menu.Content label="Edit">
			<Menu.Label>ada@example.com</Menu.Label>
			<Menu.Item shortcut="⌘Z" aria-keyshortcuts="Meta+Z">
				<ArrowCounterClockwiseIcon weight="bold" aria-hidden="true" style="flex-shrink: 0" />Undo
			</Menu.Item>
			<Menu.Item shortcut="⇧⌘Z" aria-keyshortcuts="Shift+Meta+Z">
				<ArrowClockwiseIcon weight="bold" aria-hidden="true" style="flex-shrink: 0" />Redo
			</Menu.Item>
			<Menu.Item variant="destructive" shortcut="⌫">
				<TrashIcon weight="bold" aria-hidden="true" style="flex-shrink: 0" />Delete
			</Menu.Item>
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
</style>
