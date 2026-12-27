<script lang="ts">
	import { Menu } from '#lib/primitives/menu/index';

	import ExportIcon from 'phosphor-svelte/lib/ExportIcon';
	import FilePdfIcon from 'phosphor-svelte/lib/FilePdfIcon';
	import FilePlusIcon from 'phosphor-svelte/lib/FilePlusIcon';
	import ImageIcon from 'phosphor-svelte/lib/ImageIcon';
	import PrinterIcon from 'phosphor-svelte/lib/PrinterIcon';

	let args = $props();
</script>

<div class="frame">
	<Menu.Root {...args}>
		<Menu.Trigger>
			<FilePlusIcon weight="bold" aria-hidden="true" />
			File
		</Menu.Trigger>
		<Menu.Content label="File">
			<Menu.Item>
				<FilePlusIcon weight="bold" aria-hidden="true" style="flex-shrink: 0" />New
			</Menu.Item>
			<Menu.Sub>
				<Menu.SubTrigger>
					<ExportIcon weight="bold" aria-hidden="true" style="flex-shrink: 0" />Export
				</Menu.SubTrigger>
				<Menu.SubContent label="Export">
					<Menu.Item>
						<FilePdfIcon weight="bold" aria-hidden="true" style="flex-shrink: 0" />PDF
					</Menu.Item>
					<Menu.Sub>
						<Menu.SubTrigger>
							<ImageIcon weight="bold" aria-hidden="true" style="flex-shrink: 0" />Image
						</Menu.SubTrigger>
						<Menu.SubContent label="Image">
							<Menu.Item>PNG</Menu.Item>
							<Menu.Item>JPEG</Menu.Item>
						</Menu.SubContent>
					</Menu.Sub>
				</Menu.SubContent>
			</Menu.Sub>
			<Menu.Item>
				<PrinterIcon weight="bold" aria-hidden="true" style="flex-shrink: 0" />Print
			</Menu.Item>
		</Menu.Content>
	</Menu.Root>
</div>

<style>
	.frame {
		width: 12rem;
	}

	.frame > :global(button) {
		width: 100%;
	}
</style>
