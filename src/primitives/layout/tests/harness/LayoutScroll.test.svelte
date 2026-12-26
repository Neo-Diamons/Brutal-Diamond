<script lang="ts">
	import { Shell } from '#lib/primitives/layout/shell';
	import RailRoot from '#lib/primitives/layout/rail/RailRoot.svelte';
	import SidebarRoot from '#lib/primitives/layout/sidebar/SidebarRoot.svelte';
	import SidebarContent from '#lib/primitives/layout/sidebar/SidebarContent.svelte';

	let { part }: { part: 'rail' | 'sidebar' } = $props();
</script>

<div style="height: 8rem; width: 40rem">
	<Shell.Root>
		{#if part === 'rail'}
			<RailRoot label="Sections">
				<li style="height: 40rem">Tall, non-interactive content</li>
			</RailRoot>
		{:else}
			<SidebarRoot label="Navigation">
				<SidebarContent>
					<p style="height: 40rem">Tall, non-interactive content</p>
				</SidebarContent>
			</SidebarRoot>
		{/if}
		<Shell.Main>Page</Shell.Main>
	</Shell.Root>
</div>
