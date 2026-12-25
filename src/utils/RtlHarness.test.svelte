<script lang="ts">
	import { Menu } from '#lib/primitives/menu';
	import { Rail, Shell, Sidebar } from '#lib/primitives/layout';

	let { part }: { part: 'sidebar' | 'submenu' } = $props();
</script>

{#if part === 'sidebar'}
	<Shell.Root>
		<Rail.Root label="Sections">
			<Rail.Item value="inbox" label="Inbox">I</Rail.Item>
		</Rail.Root>
		<Sidebar.Root label="Menu">
			<Sidebar.Group title="Views" open={false}>Links</Sidebar.Group>
		</Sidebar.Root>
		<Shell.Main><Sidebar.Toggle /></Shell.Main>
	</Shell.Root>
{:else}
	<div style="padding-inline: 16rem">
		<Menu.Root>
			<Menu.Trigger>File</Menu.Trigger>
			<Menu.Content>
				<Menu.Sub>
					<Menu.SubTrigger>Export</Menu.SubTrigger>
					<Menu.SubContent><Menu.Item>PDF</Menu.Item></Menu.SubContent>
				</Menu.Sub>
			</Menu.Content>
		</Menu.Root>
	</div>
{/if}
