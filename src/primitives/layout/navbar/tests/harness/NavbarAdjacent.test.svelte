<script lang="ts">
	import NavbarRoot from '#lib/primitives/layout/navbar/NavbarRoot.svelte';
	import NavbarItem from '#lib/primitives/layout/navbar/NavbarItem.svelte';

	let {
		first = true,
		second = true,
		third = false
	}: { first?: boolean; second?: boolean; third?: boolean } = $props();
</script>

<NavbarRoot label="Main">
	<NavbarItem href="#a" active={first}>First</NavbarItem>
	<NavbarItem href="#b" active={second}>Second</NavbarItem>
	<NavbarItem href="#c" active={third}>Third</NavbarItem>
</NavbarRoot>
