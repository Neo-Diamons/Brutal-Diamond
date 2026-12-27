<script lang="ts">
	import Kbd from '#lib/primitives/kbd/Kbd.svelte';

	import type { ComponentProps } from 'svelte';

	let args: ComponentProps<typeof Kbd> = $props();
</script>

<p>Press <Kbd {...args}>⌘</Kbd> + <Kbd {...args}>K</Kbd> to search.</p>
