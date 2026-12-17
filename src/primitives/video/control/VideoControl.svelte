<script lang="ts" module>
	import type { HTMLButtonAttributes } from 'svelte/elements';

	/**
	 * Props of `VideoControl`, an icon button styled like the built-in controls of `Video`. Also
	 * accepts any `<button>` attribute. Give it an `aria-label`, and an `aria-pressed` when it
	 * toggles something.
	 *
	 * Pass it to the `controls` snippet of `Video` to add a button to the bar, or inside the `trigger`
	 * snippet of a `Menu.Trigger`. An `<svg>` child is sized by `--video-controls-icon-size`.
	 *
	 * @example
	 * ```svelte
	 * <script lang="ts">
	 * 	import { Video, VideoControl } from 'brutal-diamond';
	 * <\/script>
	 *
	 * <Video src="/demo.mp4" aria-label="Product demo">
	 * 	{#snippet controls({ video })}
	 * 		<VideoControl aria-label="Picture in picture" onclick={() => video?.requestPictureInPicture()}>
	 * 			<svg viewBox="0 0 24 24" aria-hidden="true">
	 * 				<path d="M4 6h16v12H4zM12 12h6v4h-6z" fill="currentColor" />
	 * 			</svg>
	 * 		</VideoControl>
	 * 	{/snippet}
	 * </Video>
	 * ```
	 */
	export type VideoControlProps = HTMLButtonAttributes;
</script>

<script lang="ts">
	let { type = 'button', class: className, children, ...rest }: VideoControlProps = $props();
</script>

<button {type} class={['control', className]} {...rest}>{@render children?.()}</button>

<style>
	@layer bd.components {
		.control {
			display: inline-flex;
			align-items: center;
			justify-content: center;
			padding: var(--video-controls-padding);
			border: none;
			border-radius: var(--radius);
			background: transparent;
			color: inherit;
			cursor: pointer;
			pointer-events: auto;
		}

		.control:hover {
			background-color: var(--video-controls-hover-bg);
		}

		.control:focus-visible {
			outline: var(--outline-focus);
			outline-offset: var(--outline-focus-offset);
		}

		.control :global(svg) {
			display: block;
			width: var(--video-controls-icon-size);
			height: var(--video-controls-icon-size);
		}
	}
</style>
