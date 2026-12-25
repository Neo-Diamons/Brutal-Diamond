<script lang="ts">
	import type { Snippet } from 'svelte';

	let {
		label,
		height,
		element = $bindable(),
		children
	}: {
		/** Accessible name of the scroll region. */
		label?: string;
		/** CSS height of the scroll region. Without it, no region is rendered and the content is drawn as is. */
		height?: string;
		/** The scroll region element, once rendered. */
		element?: HTMLElement;
		/** Content to scroll. */
		children: Snippet;
	} = $props();
</script>

{#if height}
	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<div
		bind:this={element}
		class="scroll-region"
		role="region"
		tabindex="0"
		aria-label={label}
		style:block-size={height}
	>
		{@render children()}
	</div>
{:else}
	{@render children()}
{/if}

<style>
	@layer bd.components {
		.scroll-region {
			overflow-y: auto;
			padding-block: var(--virtual-region-padding);
			padding-inline: var(--virtual-region-padding);
			scrollbar-gutter: stable;
		}
	}
</style>
