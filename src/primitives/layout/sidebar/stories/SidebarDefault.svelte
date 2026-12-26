<script lang="ts">
	import type { ComponentProps } from 'svelte';
	import SidebarRoot from '#lib/primitives/layout/sidebar/SidebarRoot.svelte';
	import SidebarHeader from '#lib/primitives/layout/sidebar/SidebarHeader.svelte';
	import SidebarContent from '#lib/primitives/layout/sidebar/SidebarContent.svelte';
	import SidebarGroup from '#lib/primitives/layout/sidebar/SidebarGroup.svelte';
	import { Shell } from '#lib/primitives/layout/shell';
	import SidebarToggle from '#lib/primitives/layout/sidebar/SidebarToggle.svelte';
	import MagnifyingGlassIcon from 'phosphor-svelte/lib/MagnifyingGlassIcon';
	import { Input } from '#lib/primitives/form';
	import { List } from '#lib/primitives/list';
	import { Notice } from '#lib/primitives/notice';

	let args: ComponentProps<typeof SidebarRoot> = $props();

	let open = $state(true);
</script>

<div style="height: 100vh">
	<Shell.Root>
		<SidebarRoot {...args} bind:open label="Navigation">
			<SidebarHeader>
				<Input type="search" aria-label="Search" placeholder="Search">
					{#snippet icon()}<MagnifyingGlassIcon weight="bold" />{/snippet}
				</Input>
			</SidebarHeader>
			<SidebarContent>
				<SidebarGroup title="Workspace">
					<List.Root variant="secondary">
						<List.Item href="#dashboard" active>Dashboard</List.Item>
						<List.Item href="#activity">Activity</List.Item>
					</List.Root>
				</SidebarGroup>
				<SidebarGroup title="Saved views">
					<List.Root variant="secondary">
						<List.Item href="#tasks">Open tasks</List.Item>
						<List.Item href="#failed">Failed builds</List.Item>
					</List.Root>
				</SidebarGroup>
			</SidebarContent>
		</SidebarRoot>
		<Shell.Main>
			<div
				style="display: flex; flex-direction: column; gap: var(--gap-lg); padding: var(--space-9)"
			>
				<SidebarToggle />
				<Notice>The page content goes here.</Notice>
			</div>
		</Shell.Main>
	</Shell.Root>
</div>
