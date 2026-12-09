<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	/**
	 * Props of `Rail.Group`, a set of related entries in a rail, set off from the previous entries by
	 * spacing or an optional divider. Also accepts any `<li>` attribute.
	 *
	 * @example
	 * ```svelte
	 * <script lang="ts">
	 * 	import { Rail, Shell, Sidebar } from 'brutal-diamond';
	 * 	import ChartBarIcon from 'phosphor-svelte/lib/ChartBarIcon';
	 * 	import FolderIcon from 'phosphor-svelte/lib/FolderIcon';
	 * 	import GearIcon from 'phosphor-svelte/lib/GearIcon';
	 * 	import PaperPlaneIcon from 'phosphor-svelte/lib/PaperPlaneIcon';
	 * 	import TrayIcon from 'phosphor-svelte/lib/TrayIcon';
	 * 	import UsersIcon from 'phosphor-svelte/lib/UsersIcon';
	 *
	 * 	let section = $state('inbox');
	 * <\/script>
	 *
	 * <Shell.Root>
	 * 	<Rail.Root bind:value={section} label="Sections">
	 * 		<Rail.Header><Sidebar.Toggle /></Rail.Header>
	 * 		<Rail.Group label="Mail">
	 * 			<Rail.Item value="inbox" label="Inbox">
	 * 				<TrayIcon weight="bold" aria-hidden="true" />
	 * 			</Rail.Item>
	 * 			<Rail.Item value="sent" label="Sent">
	 * 				<PaperPlaneIcon weight="bold" aria-hidden="true" />
	 * 			</Rail.Item>
	 * 		</Rail.Group>
	 * 		<Rail.Group label="Workspace" divider>
	 * 			<Rail.Item value="projects" label="Projects">
	 * 				<FolderIcon weight="bold" aria-hidden="true" />
	 * 			</Rail.Item>
	 * 			<Rail.Item value="team" label="Team">
	 * 				<UsersIcon weight="bold" aria-hidden="true" />
	 * 			</Rail.Item>
	 * 			<Rail.Item value="reports" label="Reports">
	 * 				<ChartBarIcon weight="bold" aria-hidden="true" />
	 * 			</Rail.Item>
	 * 		</Rail.Group>
	 * 		<Rail.Footer>
	 * 			<Rail.Item href="/settings" label="Settings">
	 * 				<GearIcon weight="bold" aria-hidden="true" />
	 * 			</Rail.Item>
	 * 		</Rail.Footer>
	 * 	</Rail.Root>
	 * 	<Sidebar.Root label="Navigation">
	 * 		<Sidebar.Section value="inbox">Inbox links</Sidebar.Section>
	 * 		<Sidebar.Section value="sent">Sent links</Sidebar.Section>
	 * 		<Sidebar.Section value="projects">Project links</Sidebar.Section>
	 * 		<Sidebar.Section value="team">Team links</Sidebar.Section>
	 * 		<Sidebar.Section value="reports">Report links</Sidebar.Section>
	 * 	</Sidebar.Root>
	 * </Shell.Root>
	 * ```
	 */
	export type RailGroupProps = Omit<HTMLAttributes<HTMLLIElement>, 'children'> & {
		/** Accessible name of the group, announced by assistive technology. */
		label?: string;
		/** Draws a divider above the group, in place of the plain spacing. Defaults to `false`. */
		divider?: boolean;
		/** The `Rail.Item`s of the group. */
		children?: Snippet;
	};
</script>

<script lang="ts">
	let { label, divider = false, class: className, children, ...rest }: RailGroupProps = $props();
</script>

<li {...rest} class={['group', divider && 'divider', className]}>
	<ul class="items" role="list" aria-label={label}>
		{@render children?.()}
	</ul>
</li>

<style>
	@layer bd.components {
		:global(li) + .group {
			margin-top: var(--layout-padding);
		}

		.divider {
			padding-top: var(--layout-gap);
			border-block-start: var(--layout-border);
		}

		.items {
			display: flex;
			flex-direction: column;
			align-items: center;
			gap: var(--layout-gap);
			margin: 0;
			padding: 0;
			list-style: none;
		}
	}
</style>
