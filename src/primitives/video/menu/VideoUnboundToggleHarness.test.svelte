<script lang="ts">
	import Video from '#lib/primitives/video/video/Video.svelte';
	import { VideoMenu } from './index';
	import sampleClip from '#lib/primitives/video/testing/sample-clip.webm?url';
</script>

<Video src={sampleClip} muted showSettings aria-label="Demo">
	{#snippet settings()}
		<VideoMenu.Toggle>Loop</VideoMenu.Toggle>
	{/snippet}
</Video>
