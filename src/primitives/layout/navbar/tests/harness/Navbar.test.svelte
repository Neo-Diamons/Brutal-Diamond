<script lang="ts">
	import { Navbar } from '#lib/primitives/layout/navbar/index';

	let {
		fixed = false,
		value = $bindable('home'),
		onclick
	}: { fixed?: boolean; value?: string; onclick?: (event: MouseEvent) => void } = $props();
</script>

<Navbar.Root label="Main" {fixed} bind:value>
	<Navbar.Item href="#home" value="home" {onclick}>
		{#snippet icon()}<svg viewBox="0 0 24 24" data-testid="home-icon">
				<path d="M4 11l8-7 8 7v9H4z" />
			</svg>{/snippet}
		Home
	</Navbar.Item>
	<Navbar.Item href="#search" value="search" {onclick}>Search</Navbar.Item>
	<Navbar.Item href="#inbox" value="inbox" disabled {onclick}>Inbox</Navbar.Item>
</Navbar.Root>

<p data-testid="value">{value}</p>
