<script lang="ts">
	import type { ComponentProps } from 'svelte';
	import ArrowCounterClockwiseIcon from 'phosphor-svelte/lib/ArrowCounterClockwiseIcon';
	import Video from '#lib/primitives/video/video/Video.svelte';
	import VideoControl from '#lib/primitives/video/control/VideoControl.svelte';
	import { VideoPlayer } from '#lib/primitives/video/player';

	let args: ComponentProps<typeof Video> = $props();
</script>

<div class="frame layout">
	<VideoPlayer.Root aria-label="Lecture" muted={args.muted}>
		{#snippet children(player)}
			<div class="picture">
				<VideoPlayer.Screen src={args.src ?? undefined} ratio="16 / 9" />
				<VideoPlayer.Feedback />
			</div>
			<VideoPlayer.Seek />
			<div class="bar">
				<VideoPlayer.Play />
				<VideoControl
					aria-label="Back 5 seconds"
					onclick={() => (player.currentTime = Math.max(0, player.currentTime - 5))}
				>
					<ArrowCounterClockwiseIcon aria-hidden="true" />
				</VideoControl>
				<VideoPlayer.Time />
				<span class="end"></span>
				<VideoPlayer.Sound />
				<VideoPlayer.Settings />
				<VideoPlayer.Fullscreen />
			</div>
		{/snippet}
	</VideoPlayer.Root>
</div>

<style>
	.frame {
		width: min(40rem, 90vw);
	}

	.layout,
	.picture {
		position: relative;
	}

	.layout {
		display: flex;
		flex-direction: column;
		gap: var(--gap-sm);
	}

	.picture {
		overflow: hidden;
		border: var(--border-thin);
		border-radius: var(--radius);
		background-color: var(--bg-canvas);
	}

	.bar {
		display: flex;
		align-items: center;
		gap: var(--gap-xs);
	}

	.end {
		margin-inline-start: auto;
	}
</style>
