<script lang="ts">
	import { Combobox } from '#lib/primitives/form/combobox';
	import { Select, type SelectTriggerProps } from '#lib/primitives/form/select';
	import { Shell, Sidebar, type SidebarToggleProps } from '#lib/primitives/layout';

	let {
		toggleMessages,
		selectMessages
	}: {
		toggleMessages?: SidebarToggleProps['messages'];
		selectMessages?: SelectTriggerProps['messages'];
	} = $props();
</script>

<Combobox.Root label="Fruit">
	<Combobox.Input />
	<Combobox.Content />
</Combobox.Root>

<Select.Root label="Tags" multiple value={['a']}>
	<Select.Trigger messages={selectMessages} />
	<Select.Content>
		<Select.Item value="a" label="Alpha">Alpha</Select.Item>
	</Select.Content>
</Select.Root>

<Shell.Root>
	<Sidebar.Root label="Menu">Links</Sidebar.Root>
	<Shell.Main><Sidebar.Toggle messages={toggleMessages} /></Shell.Main>
</Shell.Root>
