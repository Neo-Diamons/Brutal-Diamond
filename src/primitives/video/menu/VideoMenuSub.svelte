<script lang="ts" module>
	import type { Snippet } from 'svelte';

	/**
	 * Props of `VideoMenu.Sub`, a line of the settings menu of `Video` that opens a page of its own,
	 * with a back line on top. Sub-menus can be nested.
	 *
	 * @example
	 * ```svelte
	 * <script lang="ts">
	 * 	import { Video, VideoMenu } from 'brutal-diamond';
	 *
	 * 	let quality = $state('720p');
	 * <\/script>
	 *
	 * <Video src="/demo.mp4" aria-label="Demo">
	 * 	{#snippet settings()}
	 * 		<VideoMenu.Sub label="Quality" value={quality}>
	 * 			<VideoMenu.Group label="Quality" bind:value={quality}>
	 * 				<VideoMenu.Option value="1080p">1080p</VideoMenu.Option>
	 * 				<VideoMenu.Option value="720p">720p</VideoMenu.Option>
	 * 			</VideoMenu.Group>
	 * 		</VideoMenu.Sub>
	 * 	{/snippet}
	 * </Video>
	 * ```
	 */
	export type VideoMenuSubProps = {
		/** Name of the line and title of its page. */
		label: string;
		/** Text shown at the end of the line, such as the current setting. */
		value?: string;
		/** Disables the line. Defaults to `false`. */
		disabled?: boolean;
		/** The lines of the page. */
		children?: Snippet;
	};
</script>

<script lang="ts">
	import { useVideoMessages } from '#lib/primitives/video/player/messages';
	import { setContext } from 'svelte';

	import {
		getVideoMenu,
		getVideoMenuPage,
		VIDEO_MENU_PAGE,
		type VideoMenuPageContext
	} from './context';
	import VideoMenuRow from './internal/VideoMenuRow.svelte';

	let { label, value, disabled = false, children }: VideoMenuSubProps = $props();

	const messages = useVideoMessages();
	const text = $derived(messages());

	const menu = getVideoMenu('VideoMenu.Sub');
	const parent = getVideoMenuPage('VideoMenu.Sub');
	const id = $props.id();

	setContext<VideoMenuPageContext>(VIDEO_MENU_PAGE, {
		id,
		get active() {
			return menu.current === id;
		}
	});

	const isOpen = $derived(menu.path.includes(id));
	const isShown = $derived(menu.current === id);
</script>

{#if parent.active}
	<VideoMenuRow data-page-row={id} aria-haspopup="true" {disabled} onclick={() => menu.push(id)}>
		<span data-part="label">{label}</span>
		{#if value}
			<span data-part="value">{value}</span>
		{/if}
		<svg data-part="chevron" viewBox="0 0 24 24" aria-hidden="true">
			<path d="m9 6 6 6-6 6" stroke="currentColor" stroke-width="2" fill="none" />
		</svg>
	</VideoMenuRow>
{/if}

{#if isOpen}
	{#if isShown}
		<VideoMenuRow aria-label={text.back(label)} onclick={() => menu.back()}>
			<svg data-part="chevron" viewBox="0 0 24 24" aria-hidden="true">
				<path d="m15 6-6 6 6 6" stroke="currentColor" stroke-width="2" fill="none" />
			</svg>
			<span data-part="label">{label}</span>
		</VideoMenuRow>
	{/if}
	{@render children?.()}
{/if}
