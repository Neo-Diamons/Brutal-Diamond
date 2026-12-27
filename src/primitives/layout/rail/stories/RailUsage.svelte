<script lang="ts">
	import RailRoot from '#lib/primitives/layout/rail/RailRoot.svelte';
	import RailItem from '#lib/primitives/layout/rail/RailItem.svelte';
	import RailFooter from '#lib/primitives/layout/rail/RailFooter.svelte';

	import { Shell } from '#lib/primitives/layout/shell';
	import { Notice } from '#lib/primitives/notice';

	import type { ComponentProps } from 'svelte';
	import ChartBarIcon from 'phosphor-svelte/lib/ChartBarIcon';
	import FolderIcon from 'phosphor-svelte/lib/FolderIcon';
	import TrayIcon from 'phosphor-svelte/lib/TrayIcon';
	import GearIcon from 'phosphor-svelte/lib/GearIcon';
	import UserIcon from 'phosphor-svelte/lib/UserIcon';

	let args: ComponentProps<typeof RailRoot> = $props();

	let value = $state('inbox');
</script>

<div style="height: 100vh">
	<Shell.Root>
		<RailRoot {...args} bind:value label="Sections">
			<RailItem value="inbox" label="Inbox">
				<TrayIcon weight="bold" aria-hidden="true" />
			</RailItem>
			<RailItem value="projects" label="Projects">
				<FolderIcon weight="bold" aria-hidden="true" />
			</RailItem>
			<RailItem value="archive" label="Archive" disabled>
				<ChartBarIcon weight="bold" aria-hidden="true" />
			</RailItem>
			<RailFooter>
				<RailItem href="#settings" label="Settings">
					<GearIcon weight="bold" aria-hidden="true" />
				</RailItem>
				<RailItem href="#account" label="Account">
					<UserIcon weight="bold" aria-hidden="true" />
				</RailItem>
			</RailFooter>
		</RailRoot>
		<Shell.Main>
			<div
				style="display: flex; flex-direction: column; gap: var(--gap-lg); padding: var(--space-9)"
			>
				<Notice>Current section: {value}</Notice>
			</div>
		</Shell.Main>
	</Shell.Root>
</div>
