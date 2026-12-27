<script lang="ts">
	import { Navbar } from '#lib/primitives/layout/navbar/index';

	import type { ComponentProps } from 'svelte';
	import ChatCircleIcon from 'phosphor-svelte/lib/ChatCircleIcon';
	import GearIcon from 'phosphor-svelte/lib/GearIcon';
	import HouseIcon from 'phosphor-svelte/lib/HouseIcon';

	let args: ComponentProps<typeof Navbar.Root> = $props();

	let value = $state('home');
</script>

<div style="display: flex; flex-direction: column; min-height: var(--navbar-story-height, 100vh)">
	<div style="flex: 1"></div>

	<Navbar.Root {...args} bind:value>
		<Navbar.Item href="#home" value="home">
			{#snippet icon()}<HouseIcon />{/snippet}
			Home
		</Navbar.Item>
		<Navbar.Item href="#inbox" value="inbox" disabled>
			{#snippet icon()}<ChatCircleIcon />{/snippet}
			Inbox
		</Navbar.Item>
		<Navbar.Item href="#settings" value="settings">
			{#snippet icon()}<GearIcon />{/snippet}
			Settings
		</Navbar.Item>
	</Navbar.Root>
</div>
