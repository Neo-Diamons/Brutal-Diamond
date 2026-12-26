<script lang="ts">
	import Video from '#lib/primitives/video/Video.svelte';
	import { VideoMenu } from '#lib/primitives/video/menu/index';
	import sampleClip from '#lib/testing/story/sample-clip.webm?url';
</script>

<Video src={sampleClip} muted showSettings aria-label="Demo">
	{#snippet settings()}
		<VideoMenu.Toggle>Loop</VideoMenu.Toggle>
	{/snippet}
</Video>
