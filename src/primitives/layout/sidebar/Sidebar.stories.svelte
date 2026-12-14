<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { expect, userEvent, within } from 'storybook/test';

	import SidebarRoot from './SidebarRoot.svelte';
	import SidebarHeader from './SidebarHeader.svelte';
	import SidebarContent from './SidebarContent.svelte';
	import SidebarGroup from './SidebarGroup.svelte';
	import { Shell } from '#lib/primitives/layout/shell';
	import SidebarToggle from './SidebarToggle.svelte';
	import MagnifyingGlassIcon from 'phosphor-svelte/lib/MagnifyingGlassIcon';
	import { Input } from '#lib/primitives/form';
	import { List } from '#lib/primitives/list';

	import { Notice } from '#lib/primitives/notice';

	const { Story } = defineMeta({
		title: 'Primitives/Layout/Sidebar',
		component: SidebarRoot,
		parameters: { layout: 'fullscreen' }
	});
</script>

<script lang="ts">
	let open = $state(true);
</script>

<Story
	name="Default"
	play={async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const labels = canvas.getByRole('button', { name: 'Saved views' });

		await userEvent.click(labels);

		await expect(labels).toHaveAttribute('aria-expanded', 'false');
	}}
>
	{#snippet template(args)}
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
	{/snippet}
</Story>
