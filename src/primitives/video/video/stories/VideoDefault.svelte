<script lang="ts">
	import type { ComponentProps } from 'svelte';
	import Video from '#lib/primitives/video/video/Video.svelte';

	let args: ComponentProps<typeof Video> = $props();
</script>

<div class="frame"><Video {...args} /></div>

<style>
	.frame {
		width: min(40rem, 90vw);
	}
</style>
