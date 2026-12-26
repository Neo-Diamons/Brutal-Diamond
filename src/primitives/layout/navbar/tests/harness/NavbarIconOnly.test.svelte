<script lang="ts">
	import { Navbar } from '#lib/primitives/layout/navbar/index';
</script>

<Navbar.Root label="Main" value="home">
	<Navbar.Item href="#home" value="home" label="Home">
		{#snippet icon()}<svg viewBox="0 0 24 24"><path d="M4 11l8-7 8 7v9H4z" /></svg>{/snippet}
	</Navbar.Item>
	<Navbar.Item href="#search" value="search" label="Search">
		{#snippet icon()}<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7" /></svg>{/snippet}
	</Navbar.Item>
</Navbar.Root>
