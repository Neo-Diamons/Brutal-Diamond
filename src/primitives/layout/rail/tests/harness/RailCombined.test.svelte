<script lang="ts">
	import { Shell } from '#lib/primitives/layout/shell';
	import RailRoot from '#lib/primitives/layout/rail/RailRoot.svelte';
	import RailItem from '#lib/primitives/layout/rail/RailItem.svelte';
	import SidebarRoot from '#lib/primitives/layout/sidebar/SidebarRoot.svelte';
	import SidebarContent from '#lib/primitives/layout/sidebar/SidebarContent.svelte';
	import SidebarSection from '#lib/primitives/layout/sidebar/SidebarSection.svelte';

	let {
		open = $bindable(true),
		onclick
	}: { open?: boolean; onclick?: (event: MouseEvent) => void } = $props();

	let section = $state('overview');
	let page = $state('dashboard');

	function go(next: string) {
		return (event: MouseEvent) => {
			event.preventDefault();
			page = next;
		};
	}
</script>

<Shell.Root>
	<RailRoot bind:value={section} label="Sections">
		<RailItem
			href="#dashboard"
			value="overview"
			label="Dashboard"
			active={page === 'dashboard'}
			onclick={(event) => {
				onclick?.(event);
				go('dashboard')(event);
			}}
		>
			D
		</RailItem>
		<RailItem value="projects" label="Projects">P</RailItem>
		<RailItem href="#reports" value="reports" label="Reports" disabled>R</RailItem>
		<RailItem
			href="#settings"
			label="Settings"
			active={page === 'settings'}
			onclick={go('settings')}
		>
			S
		</RailItem>
	</RailRoot>
	<SidebarRoot bind:open label="Navigation">
		<SidebarContent>
			<SidebarSection value="overview">Overview links</SidebarSection>
			<SidebarSection value="projects">Project links</SidebarSection>
			<SidebarSection value="reports">Report links</SidebarSection>
		</SidebarContent>
	</SidebarRoot>
</Shell.Root>

<p data-testid="page">{page}</p>
<p data-testid="open">{open}</p>
