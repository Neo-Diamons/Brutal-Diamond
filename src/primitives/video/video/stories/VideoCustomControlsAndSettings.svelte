<script lang="ts">
	import type { ComponentProps } from 'svelte';
	import ArrowCounterClockwiseIcon from 'phosphor-svelte/lib/ArrowCounterClockwiseIcon';
	import Video from '#lib/primitives/video/video/Video.svelte';
	import VideoControl from '#lib/primitives/video/control/VideoControl.svelte';
	import { VideoMenu } from '#lib/primitives/video/menu';

	let args: ComponentProps<typeof Video> = $props();

	let looping = $state(false);

	let quality = $state('720p');

	let brightness = $state(1);

	let subtitles = $state('Off');

	let subtitleSize = $state('Medium');

	function resetSettings(): void {
		looping = false;
		quality = '720p';
		subtitles = 'Off';
		subtitleSize = 'Medium';
		brightness = 1;
	}
</script>

<div class="frame">
	<Video
		src={args.src ?? undefined}
		muted={args.muted}
		loop={looping}
		aria-label="Product demo"
		style={`filter: brightness(${brightness})`}
	>
		{#snippet controls({ video })}
			<VideoControl
				aria-label="Back 5 seconds"
				onclick={() => video && (video.currentTime = Math.max(0, video.currentTime - 5))}
			>
				<ArrowCounterClockwiseIcon aria-hidden="true" />
			</VideoControl>
		{/snippet}
		{#snippet settings({ video })}
			<VideoMenu.Toggle bind:checked={looping}>Loop</VideoMenu.Toggle>
			<VideoMenu.Sub label="Quality" value={quality}>
				<VideoMenu.Group label="Quality" bind:value={quality}>
					<VideoMenu.Option value="Auto">Auto</VideoMenu.Option>
					<VideoMenu.Option value="1080p">1080p</VideoMenu.Option>
					<VideoMenu.Option value="720p">720p</VideoMenu.Option>
					<VideoMenu.Option value="480p">480p</VideoMenu.Option>
				</VideoMenu.Group>
			</VideoMenu.Sub>
			<VideoMenu.Sub label="Subtitles" value={subtitles}>
				<VideoMenu.Group label="Language" bind:value={subtitles}>
					<VideoMenu.Option value="Off">Off</VideoMenu.Option>
					<VideoMenu.Option value="English">English</VideoMenu.Option>
					<VideoMenu.Option value="Français">Français</VideoMenu.Option>
				</VideoMenu.Group>
				<VideoMenu.Sub label="Size" value={subtitleSize}>
					<VideoMenu.Group label="Size" bind:value={subtitleSize}>
						<VideoMenu.Option value="Small">Small</VideoMenu.Option>
						<VideoMenu.Option value="Medium">Medium</VideoMenu.Option>
						<VideoMenu.Option value="Large">Large</VideoMenu.Option>
					</VideoMenu.Group>
				</VideoMenu.Sub>
			</VideoMenu.Sub>
			<VideoMenu.Sub label="Brightness" value={`${Math.round(brightness * 100)}%`}>
				<VideoMenu.Slider
					label="Brightness"
					min={0.5}
					max={1.5}
					step={0.05}
					marks={[0.5, 1, 1.5]}
					format={(value) => `${Math.round(value * 100)}%`}
					bind:value={brightness}
				/>
			</VideoMenu.Sub>
			<VideoMenu.Item onselect={() => video?.requestPictureInPicture()}>
				Picture in picture
			</VideoMenu.Item>
			<VideoMenu.Item keepOpen onselect={resetSettings}>Reset settings</VideoMenu.Item>
		{/snippet}
	</Video>
</div>

<style>
	.frame {
		width: min(40rem, 90vw);
	}
</style>
