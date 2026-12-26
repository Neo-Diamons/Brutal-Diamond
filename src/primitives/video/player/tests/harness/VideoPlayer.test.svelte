<script lang="ts">
	import { VideoControl } from '#lib/primitives/video/control';
	import { VideoMenu } from '#lib/primitives/video/menu';
	import { VideoPlayer } from '#lib/primitives/video/player/index';
	import sampleClip from '#lib/primitives/video/testing/sample-clip.webm?url';

	let looped = $state(false);
	let muted = $state(false);
	let rate = $state(1);
	let skips = $state(0);
</script>

<VideoPlayer.Root aria-label="Lecture" bind:muted bind:playbackRate={rate} data-testid="root">
	{#snippet children(player)}
		<div class="stage" style="position: relative">
			<VideoPlayer.Screen src={sampleClip} loop={looped} data-testid="video" />
			<VideoPlayer.Feedback />
		</div>

		<div class="bar" style="display: flex; align-items: center; gap: 8px; color: rebeccapurple">
			<VideoPlayer.Play />
			<VideoPlayer.Time />
			<VideoControl
				aria-label="Skip 1 second"
				onclick={() => {
					skips += 1;
					player.currentTime += 1;
				}}
			>
				+1
			</VideoControl>
			<VideoPlayer.Seek />
			<VideoPlayer.Sound />
			<VideoPlayer.Settings>
				<VideoMenu.Toggle bind:checked={looped}>Loop</VideoMenu.Toggle>
			</VideoPlayer.Settings>
			<VideoPlayer.Fullscreen />
		</div>

		<output data-testid="state">{player.paused}|{muted}|{rate}|{skips}|{looped}</output>
	{/snippet}
</VideoPlayer.Root>
