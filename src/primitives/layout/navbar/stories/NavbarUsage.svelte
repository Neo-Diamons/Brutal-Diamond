<script lang="ts">
	import { Navbar } from '#lib/primitives/layout/navbar';
</script>

<div style="display: flex; flex-direction: column; min-height: var(--navbar-story-height, 100vh)">
	<div style="flex: 1"></div>

	<Navbar.Root label="Main">
		<Navbar.Item href="#home" active>Home</Navbar.Item>
		<Navbar.Item href="#search">Search</Navbar.Item>
	</Navbar.Root>
</div>
