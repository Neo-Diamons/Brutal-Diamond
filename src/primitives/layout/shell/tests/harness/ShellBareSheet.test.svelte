<script lang="ts">
	import { Shell } from '#lib/primitives/layout/shell/index';
	import NavbarRoot from '#lib/primitives/layout/navbar/NavbarRoot.svelte';
	import NavbarItem from '#lib/primitives/layout/navbar/NavbarItem.svelte';
	import Sheet from '#lib/primitives/sheet/Sheet.svelte';
	import SidebarRoot from '#lib/primitives/layout/sidebar/SidebarRoot.svelte';

	let {
		open = true,
		sidebar = false,
		shellOpen = false
	}: { open?: boolean; sidebar?: boolean; shellOpen?: boolean } = $props();
</script>

<div style="height: 24rem; width: 24rem" data-testid="frame">
	<Shell.Root open={shellOpen}>
		<Shell.Main>Page content.</Shell.Main>
		<NavbarRoot label="Quick links">
			<NavbarItem href="#inbox" label="Inbox">I</NavbarItem>
		</NavbarRoot>
		{#if sidebar}
			<SidebarRoot label="Navigation">Links</SidebarRoot>
		{:else}
			<Sheet label="Filters" {open} full>Filters</Sheet>
		{/if}
	</Shell.Root>
</div>
