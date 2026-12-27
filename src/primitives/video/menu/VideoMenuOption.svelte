<script lang="ts" module>
	import type { HTMLButtonAttributes } from 'svelte/elements';

	/**
	 * Props of `VideoMenu.Option`, one choice of a `VideoMenu.Group`. Also accepts any `<button>`
	 * attribute except `onclick`.
	 *
	 * @example
	 * ```svelte
	 * <script lang="ts">
	 * 	import { Video, VideoMenu } from 'brutal-diamond';
	 * <\/script>
	 *
	 * <Video src="/demo.mp4" aria-label="Demo">
	 * 	{#snippet settings()}
	 * 		<VideoMenu.Group label="Quality">
	 * 			<VideoMenu.Option value="720p">720p</VideoMenu.Option>
	 * 		</VideoMenu.Group>
	 * 	{/snippet}
	 * </Video>
	 * ```
	 */
	export type VideoMenuOptionProps = Omit<HTMLButtonAttributes, 'onclick' | 'value'> & {
		/** Value the group takes when this option is chosen. */
		value: string;
	};
</script>

<script lang="ts">
	import { getContext } from 'svelte';

	import { VIDEO_MENU_GROUP, type VideoMenuGroupContext } from './context';
	import VideoMenuRow from './internal/VideoMenuRow.svelte';

	let { value, children, ...rest }: VideoMenuOptionProps = $props();

	const group = getContext<VideoMenuGroupContext | undefined>(VIDEO_MENU_GROUP);
	if (!group) throw new Error('VideoMenu.Option must be used inside VideoMenu.Group');

	const checked = $derived(group.value === value);
</script>

<VideoMenuRow {...rest} role="radio" aria-checked={checked} onclick={() => group.choose(value)}>
	<span data-part="mark">
		{#if checked}
			<svg viewBox="0 0 24 24" aria-hidden="true">
				<path d="m5 12 5 5 9-10" stroke="currentColor" stroke-width="2" fill="none" />
			</svg>
		{/if}
	</span>
	<span data-part="label">{@render children?.()}</span>
</VideoMenuRow>
