<script lang="ts">
	import { Menu } from '#lib/primitives/menu/index';

	let {
		onselect,
		checked = $bindable(false),
		sort = $bindable('name'),
		subOpen = $bindable(false)
	}: {
		onselect?: (name: string) => void;
		checked?: boolean;
		sort?: string;
		subOpen?: boolean;
	} = $props();
</script>

<Menu.Root>
	<Menu.Trigger>Actions</Menu.Trigger>
	<Menu.Content label="Actions">
		<Menu.Label>Signed in</Menu.Label>
		<Menu.Item shortcut="⌘E" onselect={() => onselect?.('Edit')}>Edit</Menu.Item>
		<Menu.CheckboxItem bind:checked onselect={() => onselect?.('Grid')}>Grid</Menu.CheckboxItem>
		<Menu.RadioGroup label="Sort by" bind:value={sort}>
			<Menu.RadioItem value="name">Name</Menu.RadioItem>
			<Menu.RadioItem value="date">Date</Menu.RadioItem>
		</Menu.RadioGroup>
		<Menu.Sub bind:open={subOpen}>
			<Menu.SubTrigger>Export</Menu.SubTrigger>
			<Menu.SubContent label="Export">
				<Menu.Item onselect={() => onselect?.('PDF')}>PDF</Menu.Item>
				<Menu.Sub>
					<Menu.SubTrigger>Image</Menu.SubTrigger>
					<Menu.SubContent label="Image">
						<Menu.Item onselect={() => onselect?.('PNG')}>PNG</Menu.Item>
					</Menu.SubContent>
				</Menu.Sub>
			</Menu.SubContent>
		</Menu.Sub>
		<Menu.Item>Last</Menu.Item>
	</Menu.Content>
</Menu.Root>
