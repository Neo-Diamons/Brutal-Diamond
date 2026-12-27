<script lang="ts">
	import SidebarRoot from '#lib/primitives/layout/sidebar/SidebarRoot.svelte';
	import SidebarHeader from '#lib/primitives/layout/sidebar/SidebarHeader.svelte';
	import SidebarContent from '#lib/primitives/layout/sidebar/SidebarContent.svelte';
	import SidebarGroup from '#lib/primitives/layout/sidebar/SidebarGroup.svelte';
	import SidebarToggle from '#lib/primitives/layout/sidebar/SidebarToggle.svelte';

	import { Card } from '#lib/primitives/card';
	import Progress from '#lib/primitives/progress/Progress.svelte';
	import { H1, H2 } from '#lib/primitives/typography';
	import { Shell } from '#lib/primitives/layout/shell';
	import { Input } from '#lib/primitives/form';
	import { List } from '#lib/primitives/list';
	import { Notice } from '#lib/primitives/notice';

	import type { ComponentProps } from 'svelte';
	import MagnifyingGlassIcon from 'phosphor-svelte/lib/MagnifyingGlassIcon';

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
				<H1>Dashboard</H1>
				<Notice>Deployments are paused until 18:00 for maintenance.</Notice>
				<Card.Root>
					<Card.Header><H2>Checkout redesign</H2></Card.Header>
					<Card.Content>
						<Progress label="Milestone" value={72} showValue />
					</Card.Content>
				</Card.Root>
			</div>
		</Shell.Main>
	</Shell.Root>
</div>
