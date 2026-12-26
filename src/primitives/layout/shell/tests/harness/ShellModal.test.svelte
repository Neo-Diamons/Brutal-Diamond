<script lang="ts">
	import { Shell } from '#lib/primitives/layout/shell/index';
	import RailRoot from '#lib/primitives/layout/rail/RailRoot.svelte';
	import RailItem from '#lib/primitives/layout/rail/RailItem.svelte';
	import SidebarRoot from '#lib/primitives/layout/sidebar/SidebarRoot.svelte';
	import SidebarContent from '#lib/primitives/layout/sidebar/SidebarContent.svelte';
	import SidebarToggle from '#lib/primitives/layout/sidebar/SidebarToggle.svelte';

	let {
		focusable = true,
		main = true,
		width = '24rem',
		open = false
	}: { focusable?: boolean; main?: boolean; width?: string; open?: boolean } = $props();
</script>

<button type="button">Outside</button>
<div style="height: 24rem; width: {width}" data-testid="frame">
	<Shell.Root {open}>
		<RailRoot label="Sections" value="inbox">
			<RailItem value="inbox" label="Inbox">I</RailItem>
		</RailRoot>
		<SidebarRoot label="Navigation">
			<SidebarContent>
				{#if focusable}
					<a href="#first">First link</a>
				{:else}
					<p>Nothing to focus</p>
				{/if}
			</SidebarContent>
		</SidebarRoot>
		{#if main}
			<Shell.Main><SidebarToggle /></Shell.Main>
		{/if}
	</Shell.Root>
</div>
