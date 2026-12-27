<script lang="ts" module>
	import type { HTMLButtonAttributes } from 'svelte/elements';

	/** Props of `VideoMenuRow`, the clickable line shared by the parts of the video menu. */
	export type VideoMenuRowProps = HTMLButtonAttributes;
</script>

<script lang="ts">
	let { type = 'button', class: className, children, ...rest }: VideoMenuRowProps = $props();
</script>

<button {type} class={['row', className]} data-row="" {...rest}>{@render children?.()}</button>

<style>
	@layer bd.components {
		.row {
			display: flex;
			align-items: center;
			gap: var(--video-menu-gap);
			box-sizing: border-box;
			width: 100%;
			padding: var(--video-menu-item-padding);
			border: none;
			border-radius: var(--radius);
			background: transparent;
			color: inherit;
			font: var(--font-field);
			text-align: start;
			cursor: pointer;
		}

		.row:hover:not(:disabled) {
			background-color: var(--video-controls-hover-bg);
		}

		.row:focus-visible {
			outline: var(--outline-focus);
			outline-offset: var(--outline-focus-offset);
		}

		.row:disabled {
			opacity: 0.5;
			cursor: default;
		}

		.row :global([data-part='label']) {
			flex: 1;
			min-width: 0;
		}

		.row :global([data-part='value']) {
			opacity: 0.7;
		}

		.row :global([data-part='mark']) {
			display: inline-flex;
			flex: none;
			width: var(--video-menu-icon-size);
			height: var(--video-menu-icon-size);
		}

		.row :global(svg) {
			display: block;
			flex: none;
			width: var(--video-menu-icon-size);
			height: var(--video-menu-icon-size);
		}

		.row :global([data-part='chevron']:dir(rtl)) {
			scale: -1 1;
		}

		.row[aria-checked] :global([data-part='track']) {
			display: inline-flex;
			flex: none;
			align-items: center;
			width: calc(var(--video-menu-icon-size) * 1.75);
			height: var(--video-menu-icon-size);
			padding: var(--space-1);
			box-sizing: border-box;
			border-radius: var(--radius);
			background-color: var(--video-progress-bg);
		}

		.row[aria-checked='true'] :global([data-part='track']) {
			background-color: var(--video-progress-fill-bg);
			justify-content: flex-end;
		}

		.row :global([data-part='thumb']) {
			width: calc(var(--video-menu-icon-size) - var(--space-2));
			height: calc(var(--video-menu-icon-size) - var(--space-2));
			border-radius: var(--radius);
			background-color: var(--video-controls-fg);
		}
	}
</style>
