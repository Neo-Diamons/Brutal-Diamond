<script lang="ts">
	import { Navbar } from '#lib/primitives/layout/navbar/index';

	import type { ComponentProps } from 'svelte';

	let args: ComponentProps<typeof Navbar.Root> = $props();

	let value = $state('home');
</script>

<div style="display: flex; flex-direction: column; min-height: var(--navbar-story-height, 100vh)">
	<div style="flex: 1"></div>

	<Navbar.Root {...args} bind:value>
		<Navbar.Item href="#home" value="home">Home</Navbar.Item>
		<Navbar.Item href="#search" value="search">Search</Navbar.Item>
		<Navbar.Item href="#settings" value="settings">Settings</Navbar.Item>
	</Navbar.Root>
</div>
