<script lang="ts">
	import Video from '#lib/primitives/video/Video.svelte';

	import type { ComponentProps } from 'svelte';

	let args: ComponentProps<typeof Video> = $props();
</script>

<div class="frame"><Video {...args} /></div>

<style>
	.frame {
		width: min(40rem, 90vw);
	}
</style>
