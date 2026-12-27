<script lang="ts">
	import { Navbar } from '#lib/primitives/layout/navbar/index';

	import type { ComponentProps } from 'svelte';
	import ChatCircleIcon from 'phosphor-svelte/lib/ChatCircleIcon';
	import GearIcon from 'phosphor-svelte/lib/GearIcon';
	import HouseIcon from 'phosphor-svelte/lib/HouseIcon';
	import MagnifyingGlassIcon from 'phosphor-svelte/lib/MagnifyingGlassIcon';

	let args: ComponentProps<typeof Navbar.Root> = $props();

	let value = $state('home');
</script>

<div style="display: flex; flex-direction: column; min-height: var(--navbar-story-height, 100vh)">
	<div style="flex: 1"></div>

	<Navbar.Root {...args} bind:value>
		<Navbar.Item href="#home" value="home" label="Home">
			{#snippet icon()}<HouseIcon />{/snippet}
		</Navbar.Item>
		<Navbar.Item href="#search" value="search" label="Search">
			{#snippet icon()}<MagnifyingGlassIcon />{/snippet}
		</Navbar.Item>
		<Navbar.Item href="#inbox" value="inbox" label="Inbox">
			{#snippet icon()}<ChatCircleIcon />{/snippet}
		</Navbar.Item>
		<Navbar.Item href="#settings" value="settings" label="Settings">
			{#snippet icon()}<GearIcon />{/snippet}
		</Navbar.Item>
	</Navbar.Root>
</div>
