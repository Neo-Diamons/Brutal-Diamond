<script lang="ts" module>
	import type { Snippet } from 'svelte';

	/**
	 * Props of `VideoMenu.Group`, a set of `VideoMenu.Option`s of which one is chosen.
	 *
	 * @example
	 * ```svelte
	 * <script lang="ts">
	 * 	import { Video, VideoMenu } from 'brutal-diamond';
	 *
	 * 	let captions = $state('off');
	 * <\/script>
	 *
	 * <Video src="/demo.mp4" aria-label="Demo">
	 * 	{#snippet settings()}
	 * 		<VideoMenu.Group label="Captions" bind:value={captions}>
	 * 			<VideoMenu.Option value="off">Off</VideoMenu.Option>
	 * 			<VideoMenu.Option value="en">English</VideoMenu.Option>
	 * 		</VideoMenu.Group>
	 * 	{/snippet}
	 * </Video>
	 * ```
	 */
	export type VideoMenuGroupProps = {
		/** Accessible name of the group. */
		label: string;
		/** Value of the chosen option. Bindable. */
		value?: string;
		/** The `VideoMenu.Option`s of the group. */
		children?: Snippet;
	};
</script>

<script lang="ts">
	import { setContext } from 'svelte';

	import { getVideoMenuPage, VIDEO_MENU_GROUP, type VideoMenuGroupContext } from './context';

	let { label, value = $bindable(), children }: VideoMenuGroupProps = $props();

	const page = getVideoMenuPage('VideoMenu.Group');

	setContext<VideoMenuGroupContext>(VIDEO_MENU_GROUP, {
		get value() {
			return value;
		},
		choose(next) {
			value = next;
		}
	});
</script>

{#if page.active}
	<div role="radiogroup" aria-label={label}>{@render children?.()}</div>
{/if}
