<script lang="ts" module>
	/**
	 * Props of `VideoPlayer.Feedback`, the round play or pause icon that flashes over the picture
	 * when the picture is clicked or Space is pressed. Place it next to `VideoPlayer.Screen`, in a
	 * box that is `position: relative`.
	 *
	 * @example
	 * ```svelte
	 * <script lang="ts">
	 * 	import { VideoPlayer } from 'brutal-diamond';
	 * <\/script>
	 *
	 * <VideoPlayer.Root aria-label="Lecture">
	 * 	<div style="position: relative">
	 * 		<VideoPlayer.Screen src="/lecture.mp4" />
	 * 		<VideoPlayer.Feedback />
	 * 	</div>
	 * </VideoPlayer.Root>
	 * ```
	 */
	export type VideoPlayerFeedbackProps = {
		/** Class added to the flashing icon. */
		class?: string;
	};
</script>

<script lang="ts">
	import { getVideoPlayer } from './context';

	let { class: className }: VideoPlayerFeedbackProps = $props();

	const player = getVideoPlayer('VideoPlayer.Feedback');
</script>

{#if player.feedback}
	{#key player.feedback.id}
		<div class={['feedback', className]} data-kind={player.feedback.kind} aria-hidden="true">
			<svg viewBox="0 0 24 24">
				{#if player.feedback.kind === 'play'}
					<path d="M8 5v14l11-7z" fill="currentColor" />
				{:else}
					<path d="M7 5h4v14H7zM13 5h4v14h-4z" fill="currentColor" />
				{/if}
			</svg>
		</div>
	{/key}
{/if}

<style>
	@layer bd.components {
		.feedback {
			position: absolute;
			inset-block-start: 50%;
			inset-inline-start: 50%;
			display: flex;
			align-items: center;
			justify-content: center;
			padding: var(--video-feedback-padding);
			border-radius: 50%;
			background-color: var(--video-controls-scrim);
			color: var(--video-controls-fg);
			opacity: 0;
			pointer-events: none;
			translate: -50% -50%;
			animation: pop var(--video-feedback-duration) ease-out;
		}

		.feedback:dir(rtl) {
			translate: 50% -50%;
		}

		.feedback svg {
			width: var(--video-feedback-size);
			height: var(--video-feedback-size);
		}

		@keyframes pop {
			from {
				opacity: 1;
				scale: 0.8;
			}

			to {
				opacity: 0;
				scale: 1.4;
			}
		}
	}
</style>
