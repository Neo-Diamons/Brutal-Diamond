<script lang="ts">
	import { Menu } from '#lib/primitives/menu/index';

	let { bare = 'sub' }: { bare?: 'sub' | 'root' } = $props();
</script>

<Menu.Root>
	{#if bare === 'root'}
		<Menu.SubTrigger>Export</Menu.SubTrigger>
	{:else}
		<Menu.Sub>
			<Menu.SubTrigger>Export</Menu.SubTrigger>
			<Menu.SubContent label="Export">
				<Menu.Item>PDF</Menu.Item>
			</Menu.SubContent>
		</Menu.Sub>
	{/if}
</Menu.Root>
