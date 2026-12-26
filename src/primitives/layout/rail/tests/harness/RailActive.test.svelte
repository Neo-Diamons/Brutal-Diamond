<script lang="ts">
	import { untrack } from 'svelte';
	import { Shell } from '#lib/primitives/layout/shell';
	import RailRoot from '#lib/primitives/layout/rail/RailRoot.svelte';
	import RailItem from '#lib/primitives/layout/rail/RailItem.svelte';
	import SidebarRoot from '#lib/primitives/layout/sidebar/SidebarRoot.svelte';
	import SidebarContent from '#lib/primitives/layout/sidebar/SidebarContent.svelte';
	import SidebarSection from '#lib/primitives/layout/sidebar/SidebarSection.svelte';

	let {
		active,
		section = 'inbox',
		onhelp
	}: { active?: boolean; section?: string; onhelp?: () => void } = $props();

	let value = $state(untrack(() => section));
</script>

<Shell.Root>
	<RailRoot bind:value label="Sections">
		<RailItem value="inbox" label="Inbox">I</RailItem>
		<RailItem value="projects" label="Projects" {active}>P</RailItem>
		{#if onhelp}<RailItem label="Help" onclick={onhelp}>?</RailItem>{/if}
	</RailRoot>
	<SidebarRoot label="Navigation">
		<SidebarContent>
			<SidebarSection value="inbox">Inbox links</SidebarSection>
			<SidebarSection value="projects">Project links</SidebarSection>
		</SidebarContent>
	</SidebarRoot>
</Shell.Root>
