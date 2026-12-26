<script lang="ts">
	import { Select } from '#lib/primitives/form/select';
	import { Shell } from '#lib/primitives/layout/shell';
	import SidebarContent from '#lib/primitives/layout/sidebar/SidebarContent.svelte';
	import SidebarRoot from '#lib/primitives/layout/sidebar/SidebarRoot.svelte';
</script>

<div style="height: 24rem; width: 64rem; --width-sidebar: 30rem">
	<Shell.Root>
		<SidebarRoot label="Navigation">
			<SidebarContent>
				<div data-testid="row">
					<Select.Root label="Status" options={[{ value: 'open', label: 'Open' }]} />
				</div>
			</SidebarContent>
		</SidebarRoot>
		<Shell.Main>Page content.</Shell.Main>
	</Shell.Root>
</div>
