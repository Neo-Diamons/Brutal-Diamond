<script lang="ts">
	import type { ComponentProps } from 'svelte';
	import ChatCircleIcon from 'phosphor-svelte/lib/ChatCircleIcon';
	import GearIcon from 'phosphor-svelte/lib/GearIcon';
	import HouseIcon from 'phosphor-svelte/lib/HouseIcon';
	import MagnifyingGlassIcon from 'phosphor-svelte/lib/MagnifyingGlassIcon';
	import { Navbar } from '#lib/primitives/layout/navbar/index';

	let args: ComponentProps<typeof Navbar.Root> = $props();

	let value = $state('home');
</script>

<Navbar.Root {...args} bind:value>
	<Navbar.Item href="#home" value="home">
		{#snippet icon()}<HouseIcon />{/snippet}
		Home
	</Navbar.Item>
	<Navbar.Item href="#search" value="search">
		{#snippet icon()}<MagnifyingGlassIcon />{/snippet}
		Search
	</Navbar.Item>
	<Navbar.Item href="#inbox" value="inbox">
		{#snippet icon()}<ChatCircleIcon />{/snippet}
		Inbox
	</Navbar.Item>
	<Navbar.Item href="#settings" value="settings">
		{#snippet icon()}<GearIcon />{/snippet}
		Settings
	</Navbar.Item>
</Navbar.Root>
