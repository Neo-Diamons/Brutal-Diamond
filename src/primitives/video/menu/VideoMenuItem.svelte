<script lang="ts" module>
	import type { HTMLButtonAttributes } from 'svelte/elements';

	/**
	 * Props of `VideoMenu.Item`, a line of the settings menu of `Video` that runs an action. Also
	 * accepts any `<button>` attribute except `onclick`; the menu closes after the action unless
	 * `keepOpen` is set.
	 *
	 * @example
	 * ```svelte
	 * <script lang="ts">
	 * 	import { Video, VideoMenu } from 'brutal-diamond';
	 * <\/script>
	 *
	 * <Video src="/demo.mp4" aria-label="Demo">
	 * 	{#snippet settings({ video })}
	 * 		<VideoMenu.Item value="Off" onselect={() => video?.requestPictureInPicture()}>
	 * 			Picture in picture
	 * 		</VideoMenu.Item>
	 * 	{/snippet}
	 * </Video>
	 * ```
	 */
	export type VideoMenuItemProps = Omit<HTMLButtonAttributes, 'onclick'> & {
		/** Text shown at the end of the line, such as the current setting. */
		value?: string;
		/** Called when the line is chosen. */
		onselect?: () => void;
		/** Keeps the menu open after the action. Defaults to `false`. */
		keepOpen?: boolean;
	};
</script>

<script lang="ts">
	import { getVideoMenu, getVideoMenuPage } from './context';
	import VideoMenuRow from './internal/VideoMenuRow.svelte';

	let { value, onselect, keepOpen = false, children, ...rest }: VideoMenuItemProps = $props();

	const menu = getVideoMenu('VideoMenu.Item');
	const page = getVideoMenuPage('VideoMenu.Item');

	function select(): void {
		onselect?.();
		if (!keepOpen) menu.close();
	}
</script>

{#if page.active}
	<VideoMenuRow {...rest} onclick={select}>
		<span data-part="label">{@render children?.()}</span>
		{#if value}
			<span data-part="value">{value}</span>
		{/if}
	</VideoMenuRow>
{/if}
