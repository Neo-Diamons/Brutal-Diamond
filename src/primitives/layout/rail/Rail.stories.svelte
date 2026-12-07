<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { expect, userEvent, within } from 'storybook/test';

	import RailRoot from './RailRoot.svelte';
	import RailItem from './RailItem.svelte';
	import RailFooter from './RailFooter.svelte';
	import { Shell } from '../shell';
	import ChartBarIcon from 'phosphor-svelte/lib/ChartBarIcon';
	import FolderIcon from 'phosphor-svelte/lib/FolderIcon';
	import TrayIcon from 'phosphor-svelte/lib/TrayIcon';
	import GearIcon from 'phosphor-svelte/lib/GearIcon';
	import UserIcon from 'phosphor-svelte/lib/UserIcon';

	import { Notice } from '../../notice';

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
			'aria-current',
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
