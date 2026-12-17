<script lang="ts">
	import VideoPlayerRoot from '#lib/primitives/video/player/VideoPlayerRoot.svelte';
	import VideoPlayerScreen from '#lib/primitives/video/player/VideoPlayerScreen.svelte';
	import VideoPlayerSettings from '#lib/primitives/video/player/VideoPlayerSettings.svelte';
	import sampleClip from '#lib/primitives/video/testing/sample-clip.webm?url';
</script>

<div style="width: 600px">
	<VideoPlayerRoot aria-label="Centered">
		<VideoPlayerScreen src={sampleClip} />
		<div style="display: flex; justify-content: center">
			<VideoPlayerSettings />
		</div>
	</VideoPlayerRoot>
</div>
