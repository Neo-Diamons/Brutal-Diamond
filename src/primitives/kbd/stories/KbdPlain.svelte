<script lang="ts">
	import type { ComponentProps } from 'svelte';
	import Kbd from '#lib/primitives/kbd/Kbd.svelte';

	let args: ComponentProps<typeof Kbd> = $props();
</script>

<p>Save with <Kbd {...args}>Ctrl+S</Kbd>.</p>
