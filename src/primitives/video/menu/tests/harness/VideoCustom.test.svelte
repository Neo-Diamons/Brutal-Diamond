<script lang="ts">
	import Video from '#lib/primitives/video/video/Video.svelte';
	import VideoControl from '#lib/primitives/video/control/VideoControl.svelte';
	import { VideoMenu } from '#lib/primitives/video/menu/index';
	import sampleClip from '#lib/primitives/video/testing/sample-clip.webm?url';

	let looped = $state(false);
	let reports = $state(0);
	let quality = $state('720p');
	let rewinds = $state(0);
</script>

<Video src={sampleClip} muted loop={looped} aria-label="Demo" data-testid="video">
	{#snippet controls({ video })}
		<VideoControl
			aria-label="Rewind"
			onclick={() => {
				rewinds += 1;
				if (video) video.currentTime = 0;
			}}
		>
			<svg viewBox="0 0 24 24" aria-hidden="true">
				<path d="M4 4h16v16H4z" fill="currentColor" />
			</svg>
		</VideoControl>
	{/snippet}
	{#snippet settings({ player, video })}
		<VideoMenu.Toggle bind:checked={looped}>Loop</VideoMenu.Toggle>
		<VideoMenu.Item value={String(reports)} onselect={() => (reports += 1)} keepOpen>
			Report
		</VideoMenu.Item>
		<VideoMenu.Sub label="Quality" value={quality}>
			<VideoMenu.Group label="Quality" bind:value={quality}>
				<VideoMenu.Option value="1080p">1080p</VideoMenu.Option>
				<VideoMenu.Option value="720p">720p</VideoMenu.Option>
			</VideoMenu.Group>
		</VideoMenu.Sub>
		<VideoMenu.Item keepOpen>
			{player.paused ? 'Paused' : 'Playing'}
			{video ? 'ready' : 'idle'}
		</VideoMenu.Item>
	{/snippet}
</Video>

<output data-testid="state">{looped}|{reports}|{quality}|{rewinds}</output>
