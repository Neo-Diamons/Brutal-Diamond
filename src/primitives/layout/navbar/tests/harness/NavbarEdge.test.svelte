<script lang="ts">
	import { Navbar } from '#lib/primitives/layout/navbar/index';

	let {
		value = $bindable('home'),
		id,
		class: className
	}: { value?: string; id?: string; class?: string } = $props();
</script>

<Navbar.Root label="Edge" bind:value {id} class={className}>
	<Navbar.Item href="#home" value="home">Home</Navbar.Item>
	<Navbar.Item href="#pinned" value="pinned" active>Pinned</Navbar.Item>
	<Navbar.Item href="#novalue">No value</Navbar.Item>
	<Navbar.Item href="#text" value="text" label="Ignored">Text</Navbar.Item>
	<Navbar.Item href="#off" value="off" disabled>Off</Navbar.Item>
</Navbar.Root>
<p data-testid="value">{value}</p>
