<script lang="ts" module>
	import type { HTMLButtonAttributes } from 'svelte/elements';

	/**
	 * Props of `VideoMenu.Toggle`, a line of the settings menu of `Video` that switches something on
	 * or off. Also accepts any `<button>` attribute except `onclick`.
	 *
	 * @example
	 * ```svelte
	 * <script lang="ts">
	 * 	import { Video, VideoMenu } from 'brutal-diamond';
	 *
	 * 	let looping = $state(false);
	 * <\/script>
	 *
	 * <Video src="/demo.mp4" loop={looping} aria-label="Demo">
	 * 	{#snippet settings()}
	 * 		<VideoMenu.Toggle bind:checked={looping}>Loop</VideoMenu.Toggle>
	 * 	{/snippet}
	 * </Video>
	 * ```
	 */
	export type VideoMenuToggleProps = Omit<HTMLButtonAttributes, 'onclick'> & {
		/** Whether the switch is on. Bindable. Defaults to `false`. */
		checked?: boolean;
	};
</script>

<script lang="ts">
	import { getVideoMenuPage } from './context';
	import VideoMenuRow from './internal/VideoMenuRow.svelte';

	let { checked = $bindable(), children, ...rest }: VideoMenuToggleProps = $props();

	const page = getVideoMenuPage('VideoMenu.Toggle');
</script>

{#if page.active}
	<VideoMenuRow
		{...rest}
		role="switch"
		aria-checked={checked ?? false}
		onclick={() => (checked = !checked)}
	>
		<span data-part="label">{@render children?.()}</span>
		<span data-part="track"><span data-part="thumb"></span></span>
	</VideoMenuRow>
{/if}
