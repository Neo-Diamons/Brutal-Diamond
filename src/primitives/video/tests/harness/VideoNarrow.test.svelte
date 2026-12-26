<script lang="ts">
	import Video from '#lib/primitives/video/Video.svelte';
	import sampleClip from '#lib/testing/story/sample-clip.webm?url';

	let { width }: { width: string } = $props();
</script>

<div style:width>
	<Video src={sampleClip} muted aria-label="Demo" data-testid="video" />
</div>
