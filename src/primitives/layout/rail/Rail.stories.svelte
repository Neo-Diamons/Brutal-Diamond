<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { expect, userEvent, within } from 'storybook/test';

	import RailRoot from './RailRoot.svelte';
	import RailItem from './RailItem.svelte';
	import RailFooter from './RailFooter.svelte';
	import { Rail } from './index';
	import { Shell } from '#lib/primitives/layout/shell';
	import { Sidebar } from '#lib/primitives/layout/sidebar';
	import ChartBarIcon from 'phosphor-svelte/lib/ChartBarIcon';
	import PaperPlaneIcon from 'phosphor-svelte/lib/PaperPlaneIcon';
	import UsersIcon from 'phosphor-svelte/lib/UsersIcon';
	import FolderIcon from 'phosphor-svelte/lib/FolderIcon';
	import TrayIcon from 'phosphor-svelte/lib/TrayIcon';
	import GearIcon from 'phosphor-svelte/lib/GearIcon';
	import UserIcon from 'phosphor-svelte/lib/UserIcon';

	import { Notice } from '#lib/primitives/notice';

	const { Story } = defineMeta({
		title: 'Primitives/Layout/Rail',
		component: RailRoot,
		parameters: { layout: 'fullscreen' }
	});
</script>

<script lang="ts">
	let value = $state('inbox');
</script>

<Story
	name="Default"
	play={async ({ canvasElement }) => {
		const canvas = within(canvasElement);

		await userEvent.click(canvas.getByRole('button', { name: 'Projects' }));

		await expect(canvas.getByRole('button', { name: 'Projects' })).toHaveAttribute(
			'aria-pressed',
			'true'
		);
	}}
>
	{#snippet template(args)}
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
	{/snippet}
</Story>

<Story name="Groups">
	{#snippet template(args)}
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
	{/snippet}
</Story>
