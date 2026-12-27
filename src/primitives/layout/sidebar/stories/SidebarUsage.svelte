<script lang="ts">
	import { List } from '#lib/primitives/list';
	import { Sidebar } from '#lib/primitives/layout/sidebar';
	import { Shell } from '#lib/primitives/layout/shell';
</script>

<div style="height: 100vh">
	<Shell.Root>
		<Sidebar.Root label="Navigation">
			<Sidebar.Content>
				<List.Root variant="secondary">
					<List.Item href="#dashboard" active>Dashboard</List.Item>
					<List.Item href="#activity">Activity</List.Item>
				</List.Root>
			</Sidebar.Content>
		</Sidebar.Root>
		<Shell.Main>
			<Sidebar.Toggle />
		</Shell.Main>
	</Shell.Root>
</div>
