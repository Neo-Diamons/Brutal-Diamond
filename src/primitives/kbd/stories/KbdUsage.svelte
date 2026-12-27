<script lang="ts">
	import type { ComponentProps } from 'svelte';
	import Kbd from '#lib/primitives/kbd/Kbd.svelte';

	let args: ComponentProps<typeof Kbd> = $props();
</script>

<p>Press <Kbd {...args}>⌘</Kbd> + <Kbd {...args}>K</Kbd> to search.</p>
