<script lang="ts">
	import { Navbar } from '#lib/primitives/layout/navbar/index';

	let { mode }: { mode: 'empty' | 'single' | 'bare' } = $props();
</script>

<Navbar.Root label="Minimal">
	{#if mode === 'single'}
		<Navbar.Item href="#only">Only</Navbar.Item>
	{:else if mode === 'bare'}
		<Navbar.Item href="#bare" />
	{/if}
</Navbar.Root>
