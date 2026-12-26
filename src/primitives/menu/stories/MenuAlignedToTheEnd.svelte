<script lang="ts">
	import DotsThreeIcon from 'phosphor-svelte/lib/DotsThreeIcon';
	import ShareNetworkIcon from 'phosphor-svelte/lib/ShareNetworkIcon';
	import { Menu } from '#lib/primitives/menu/index';

	let args = $props();
</script>

<div class="frame narrow">
	<Menu.Root {...args}>
		<Menu.Trigger>
			<DotsThreeIcon weight="bold" aria-hidden="true" />
			More
		</Menu.Trigger>
		<Menu.Content label="More">
			<Menu.Item>
				<ShareNetworkIcon weight="bold" aria-hidden="true" style="flex-shrink: 0" />Share
			</Menu.Item>
			<Menu.Item>Export as a long label</Menu.Item>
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

	.frame.narrow {
		width: 8rem;
	}
</style>
