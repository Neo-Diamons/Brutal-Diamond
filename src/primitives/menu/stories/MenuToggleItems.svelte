<script lang="ts">
	import EyeIcon from 'phosphor-svelte/lib/EyeIcon';
	import { Menu } from '#lib/primitives/menu/index';

	let args = $props();

	let showGrid = $state(true);

	let showRulers = $state(false);

	let sort = $state('name');
</script>

<div class="frame">
	<Menu.Root {...args}>
		<Menu.Trigger>
			<EyeIcon weight="bold" aria-hidden="true" />
			View
		</Menu.Trigger>
		<Menu.Content label="View">
			<Menu.CheckboxItem bind:checked={showGrid}>Grid</Menu.CheckboxItem>
			<Menu.CheckboxItem bind:checked={showRulers}>Rulers</Menu.CheckboxItem>
			<Menu.RadioGroup label="Sort by" bind:value={sort}>
				<Menu.RadioItem value="name">Name</Menu.RadioItem>
				<Menu.RadioItem value="date">Date</Menu.RadioItem>
			</Menu.RadioGroup>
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
