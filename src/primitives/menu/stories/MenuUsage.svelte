<script lang="ts">
	import { Menu } from '#lib/primitives/menu/index';

	import ArchiveIcon from 'phosphor-svelte/lib/ArchiveIcon';
	import CopyIcon from 'phosphor-svelte/lib/CopyIcon';
	import GearIcon from 'phosphor-svelte/lib/GearIcon';
	import PencilSimpleIcon from 'phosphor-svelte/lib/PencilSimpleIcon';
	import TrashIcon from 'phosphor-svelte/lib/TrashIcon';

	let args = $props();
</script>

<div class="frame">
	<Menu.Root {...args}>
		<Menu.Trigger>
			<GearIcon weight="bold" aria-hidden="true" />
			Actions
		</Menu.Trigger>
		<Menu.Content label="Actions">
			<Menu.Item>
				<PencilSimpleIcon weight="bold" aria-hidden="true" style="flex-shrink: 0" />Edit
			</Menu.Item>
			<Menu.Item>
				<CopyIcon weight="bold" aria-hidden="true" style="flex-shrink: 0" />Duplicate
			</Menu.Item>
			<Menu.Item disabled>
				<ArchiveIcon weight="bold" aria-hidden="true" style="flex-shrink: 0" />Archive
			</Menu.Item>
			<Menu.Item variant="destructive">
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
