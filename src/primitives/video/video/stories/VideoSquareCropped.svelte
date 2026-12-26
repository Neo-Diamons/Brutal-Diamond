<script lang="ts">
	import type { ComponentProps } from 'svelte';
	import Video from '#lib/primitives/video/video/Video.svelte';

	let args: ComponentProps<typeof Video> = $props();
</script>

<div class="frame narrow"><Video {...args} /></div>

<style>
	.frame {
		width: min(40rem, 90vw);
	}

	.narrow {
		width: min(20rem, 90vw);
	}
</style>
