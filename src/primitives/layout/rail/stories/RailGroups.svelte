<script lang="ts">
	import RailRoot from '#lib/primitives/layout/rail/RailRoot.svelte';
	import { Rail } from '#lib/primitives/layout/rail/index';

	import { Shell } from '#lib/primitives/layout/shell';
	import { Sidebar } from '#lib/primitives/layout/sidebar';
	import { Notice } from '#lib/primitives/notice';

	import type { ComponentProps } from 'svelte';
	import ChartBarIcon from 'phosphor-svelte/lib/ChartBarIcon';
	import PaperPlaneIcon from 'phosphor-svelte/lib/PaperPlaneIcon';
	import UsersIcon from 'phosphor-svelte/lib/UsersIcon';
	import FolderIcon from 'phosphor-svelte/lib/FolderIcon';
	import TrayIcon from 'phosphor-svelte/lib/TrayIcon';
	import GearIcon from 'phosphor-svelte/lib/GearIcon';

	let args: ComponentProps<typeof RailRoot> = $props();

	let value = $state('inbox');
</script>

<div style="height: 100vh">
	<Shell.Root>
		<Rail.Root {...args} bind:value label="Sections">
			<Rail.Header><Sidebar.Toggle /></Rail.Header>
			<Rail.Group label="Mail">
				<Rail.Item value="inbox" label="Inbox">
					<TrayIcon weight="bold" aria-hidden="true" />
				</Rail.Item>
				<Rail.Item value="sent" label="Sent">
					<PaperPlaneIcon weight="bold" aria-hidden="true" />
				</Rail.Item>
			</Rail.Group>
			<Rail.Group label="Workspace" divider>
				<Rail.Item value="projects" label="Projects">
					<FolderIcon weight="bold" aria-hidden="true" />
				</Rail.Item>
				<Rail.Item value="team" label="Team">
					<UsersIcon weight="bold" aria-hidden="true" />
				</Rail.Item>
				<Rail.Item value="reports" label="Reports">
					<ChartBarIcon weight="bold" aria-hidden="true" />
				</Rail.Item>
			</Rail.Group>
			<Rail.Footer>
				<Rail.Item href="#settings" label="Settings">
					<GearIcon weight="bold" aria-hidden="true" />
				</Rail.Item>
			</Rail.Footer>
		</Rail.Root>
		<Sidebar.Root label="Navigation">
			<Sidebar.Section value="inbox">Inbox links</Sidebar.Section>
			<Sidebar.Section value="sent">Sent links</Sidebar.Section>
			<Sidebar.Section value="projects">Project links</Sidebar.Section>
			<Sidebar.Section value="team">Team links</Sidebar.Section>
			<Sidebar.Section value="reports">Report links</Sidebar.Section>
		</Sidebar.Root>
		<Shell.Main>
			<div style="padding: var(--space-9)">
				<Notice>Current section: {value}</Notice>
			</div>
		</Shell.Main>
	</Shell.Root>
</div>
