<script lang="ts">
	import { Shell } from '../shell';
	import SidebarRoot from './SidebarRoot.svelte';

	let { wrapped = false }: { wrapped?: boolean } = $props();
</script>

<div style="height: 24rem; width: 64rem">
	<Shell.Root>
		<SidebarRoot label="Outer">
			{#if wrapped}
				<div style="height: 12rem">
					<Shell.Root>
						<SidebarRoot label="Inner">Inner content</SidebarRoot>
					</Shell.Root>
				</div>
			{:else}
				<SidebarRoot label="Inner">Inner content</SidebarRoot>
			{/if}
		</SidebarRoot>
	</Shell.Root>
</div>
