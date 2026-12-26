<script lang="ts">
	import { VideoMenu } from '#lib/primitives/video/menu';
	import { VideoPlayer } from '#lib/primitives/video/player/index';
	import type { VideoPlayerState } from '#lib/primitives/video/player/player.svelte';
	import sampleClip from '#lib/primitives/video/testing/sample-clip.webm?url';

	let {
		dir = 'ltr',
		layout = 'bar',
		custom = false,
		onplayer
	}: {
		dir?: 'ltr' | 'rtl';
		layout?: 'bar' | 'alone';
		custom?: boolean;
		onplayer?: (player: VideoPlayerState) => void;
	} = $props();

	let player = $state<VideoPlayerState>();

	$effect(() => {
		if (player) onplayer?.(player);
	});
</script>

<div {dir} style="width: 600px">
	<VideoPlayer.Root aria-label="Parts" bind:player data-testid="root">
		{#if layout === 'alone'}
			<VideoPlayer.Sound data-testid="sound" />
			<VideoPlayer.Screen src={sampleClip} data-testid="video" />
		{:else}
			<VideoPlayer.Screen src={sampleClip} data-testid="video" />
			<div style="display: flex; gap: 8px">
				{#if custom}
					<VideoPlayer.Play>
						{#snippet children(state)}
							<span>{state.paused ? 'Custom play' : 'Custom pause'}</span>
						{/snippet}
					</VideoPlayer.Play>
				{:else}
					<VideoPlayer.Play />
				{/if}
				<VideoPlayer.Time />
				<VideoPlayer.Sound data-testid="sound" />
				{#if custom}
					<VideoPlayer.Fullscreen>
						{#snippet children(state)}
							<span>{state.isExpanded ? 'Custom exit' : 'Custom enter'}</span>
						{/snippet}
					</VideoPlayer.Fullscreen>
				{:else}
					<VideoPlayer.Fullscreen />
				{/if}
				<VideoPlayer.Settings>
					{#snippet children(state)}
						<VideoMenu.Item keepOpen>{state.paused ? 'Is paused' : 'Is playing'}</VideoMenu.Item>
					{/snippet}
				</VideoPlayer.Settings>
			</div>
		{/if}
	</VideoPlayer.Root>
</div>
