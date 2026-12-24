<script lang="ts">
	import { untrack } from 'svelte';
	import { Shell } from './shell';
	import RailRoot from './rail/RailRoot.svelte';
	import RailItem from './rail/RailItem.svelte';
	import RailHeader from './rail/RailHeader.svelte';
	import RailFooter from './rail/RailFooter.svelte';
	import SidebarRoot from './sidebar/SidebarRoot.svelte';
	import SidebarHeader from './sidebar/SidebarHeader.svelte';
	import SidebarContent from './sidebar/SidebarContent.svelte';
	import SidebarSection from './sidebar/SidebarSection.svelte';
	import SidebarGroup from './sidebar/SidebarGroup.svelte';
	import SidebarFooter from './sidebar/SidebarFooter.svelte';
	import SidebarToggle from './sidebar/SidebarToggle.svelte';
	import NavbarRoot from './navbar/NavbarRoot.svelte';
	import NavbarItem from './navbar/NavbarItem.svelte';
	import Input from '#lib/primitives/form/input/Input.svelte';
	import ChartBarIcon from 'phosphor-svelte/lib/ChartBarIcon';
	import QuestionIcon from 'phosphor-svelte/lib/QuestionIcon';
	import FolderIcon from 'phosphor-svelte/lib/FolderIcon';
	import TrayIcon from 'phosphor-svelte/lib/TrayIcon';
	import GearIcon from 'phosphor-svelte/lib/GearIcon';

	let {
		rail = true,
		sidebar = true,
		header = true,
		railToggle = false,
		vetoToggle = false,
		customIcon = false,
		sections = true,
		navbar = false,
		navbarFixed = false,
		width = '64rem',
		section = $bindable('inbox'),
		open = $bindable(true),
		shellOpen,
		narrow
	}: {
		rail?: boolean;
		sidebar?: boolean;
		header?: boolean;
		railToggle?: boolean;
		vetoToggle?: boolean;
		customIcon?: boolean;
		sections?: boolean;
		navbar?: boolean;
		navbarFixed?: boolean;
		width?: string;
		section?: string;
		open?: boolean;
		shellOpen?: boolean;
		narrow?: boolean;
	} = $props();

	function pick(next: string): void {
		const closing = open && section === next;
		section = next;
		open = !closing;
	}

	let lastClick = $state('');
	let toggleClicks = $state(0);

	function countToggle(event: MouseEvent): void {
		toggleClicks += 1;
		if (vetoToggle) event.preventDefault();
	}

	let showRail = $state(untrack(() => rail));
	let showSidebar = $state(untrack(() => sidebar));
	let showNavbar = $state(untrack(() => navbar));
	let layoutWidth = $state(untrack(() => width));
</script>

<div style="height: 24rem; width: {layoutWidth}">
	<Shell.Root data-testid="root" open={shellOpen} {narrow}>
		{#if showRail}
			<RailRoot bind:value={section} label="Sections" data-testid="rail">
				{#if railToggle}
					<RailHeader><SidebarToggle onclick={countToggle} /></RailHeader>
				{/if}
				<RailItem value="inbox" label="Inbox">
					<TrayIcon weight="bold" aria-hidden="true" />
				</RailItem>
				<RailItem value="projects" label="Projects">
					<FolderIcon weight="bold" aria-hidden="true" />
				</RailItem>
				<RailItem value="archive" label="Archive" disabled>
					<ChartBarIcon weight="bold" aria-hidden="true" />
				</RailItem>
				<RailItem href="#help" label="Help" onclick={() => (lastClick = 'help')}>
					<QuestionIcon weight="bold" aria-hidden="true" />
				</RailItem>
				<RailItem href="#docs" label="Docs" active>
					<ChartBarIcon weight="bold" aria-hidden="true" />
				</RailItem>
				<RailFooter>
					<RailItem href="#prefs" label="Preferences">
						<GearIcon weight="bold" aria-hidden="true" />
					</RailItem>
				</RailFooter>
			</RailRoot>
		{/if}
		{#if showSidebar}
			<SidebarRoot bind:open label="Navigation" data-testid="sidebar">
				<SidebarHeader>
					<Input type="search" aria-label="Search" placeholder="Search" />
				</SidebarHeader>
				<SidebarContent>
					{#if sections}
						<SidebarSection value="inbox">
							<a href="#all-mail" onclick={() => (lastClick = 'all-mail')}>All mail</a>
							<SidebarGroup title="Labels">
								<a href="#work">Work</a>
							</SidebarGroup>
						</SidebarSection>
						<SidebarSection value="projects">
							<button type="button" onclick={() => (lastClick = 'new-project')}>New project</button>
						</SidebarSection>
					{:else}
						<p>Sidebar content</p>
					{/if}
				</SidebarContent>
				<SidebarFooter>
					<span>Ada</span>
					<a href="#account">Account</a>
				</SidebarFooter>
			</SidebarRoot>
		{/if}
		<Shell.Main>
			{#if header}
				<div data-testid="header">
					{#if !railToggle}
						{#if customIcon}
							<SidebarToggle onclick={countToggle}>
								<span data-testid="custom-icon">M</span>
							</SidebarToggle>
						{:else}
							<SidebarToggle onclick={countToggle} />
						{/if}
					{/if}
					Dashboard
				</div>
			{/if}
			<p>Page content</p>
		</Shell.Main>
		{#if showNavbar}
			<NavbarRoot label="Quick links" data-testid="navbar" fixed={navbarFixed}>
				<NavbarItem href="#inbox" active onclick={() => pick('inbox')}>Inbox</NavbarItem>
				<NavbarItem href="#projects" onclick={() => pick('projects')}>Projects</NavbarItem>
				<NavbarItem href="#archive" onclick={() => pick('projects')} disabled>Archive</NavbarItem>
				<NavbarItem href="#about" onclick={() => (lastClick = 'about')}>About</NavbarItem>
			</NavbarRoot>
		{/if}
	</Shell.Root>
</div>
<p data-testid="section">{section}</p>
<p data-testid="open">{open}</p>
<p data-testid="click">{lastClick}</p>
<p data-testid="toggle-clicks">{toggleClicks}</p>
<button type="button" onclick={() => (open = true)}>Set open</button>
<button type="button" onclick={() => (showRail = false)}>Remove rail</button>
<button type="button" onclick={() => (showSidebar = false)}>Remove sidebar</button>
<button type="button" onclick={() => (showNavbar = false)}>Remove navbar</button>
