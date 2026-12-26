<script lang="ts">
	import { Navbar } from '#lib/primitives/layout/navbar/index';

	let { value = $bindable('home') }: { value?: string } = $props();
</script>

<Navbar.Root label="Tools" bind:value>
	<Navbar.Item value="home">Home</Navbar.Item>
	<Navbar.Item value="search">Search</Navbar.Item>
	<Navbar.Item value="inbox" disabled>Inbox</Navbar.Item>
</Navbar.Root>

<p data-testid="value">{value}</p>
