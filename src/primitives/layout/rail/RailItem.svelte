<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { HTMLAnchorAttributes } from 'svelte/elements';

	/**
	 * Props of `Rail.Item`, one icon entry of a `Rail.Root`. With a `value` it selects the
	 * sidebar section of that name and reports it with `aria-pressed` while that section is on
	 * display, opening the sidebar if it was closed and closing it when its section is already on
	 * display; with an `href` it is a link and reports the current page with `aria-current="page"`.
	 * With both it is a link that also selects the section and reports that with `aria-expanded`;
	 * it leaves the sidebar as it is until its page is the current one, then it opens and closes
	 * the sidebar like a button. Its `label` names the item and shows in a tooltip.
	 *
	 * @example
	 * ```svelte
	 * <script lang="ts">
	 * 	import { Rail, Shell } from 'brutal-diamond';
	 * <\/script>
	 *
	 * <Shell.Root>
	 * 	<Rail.Root label="Sections" value="inbox">
	 * 		<Rail.Item value="inbox" label="Inbox">I</Rail.Item>
	 * 		<Rail.Item href="/settings" label="Settings" active>S</Rail.Item>
	 * 		<Rail.Item label="Archive" disabled>A</Rail.Item>
	 * 	</Rail.Root>
	 * </Shell.Root>
	 * ```
	 */
	export type RailItemProps = {
		/** Accessible name of the item, also shown in a tooltip. */
		label: string;
		/** Section this item selects; matches the `value` of a `Sidebar.Section`. */
		value?: string;
		/** Renders an `<a>` pointing to this URL instead of a `<button>`. */
		href?: string;
		/** Browsing context of the link. Only used with `href`. */
		target?: HTMLAnchorAttributes['target'];
		/** Relationship of the link to its target. Only used with `href`. */
		rel?: HTMLAnchorAttributes['rel'];
		/**
		 * Marks the item as the current one: the page of a link, or for a button the section on
		 * display. A button defaults to whether its `value` is the rail's; a link has no default.
		 */
		active?: boolean;
		/** Disables the item. Defaults to `false`. */
		disabled?: boolean;
		/** Called when the item is clicked. */
		onclick?: (event: MouseEvent) => void;
		/** Icon of the item. */
		children?: Snippet;
	};
</script>

<script lang="ts">
	import { Button } from '#lib/primitives/button';
	import { Tooltip } from '#lib/primitives/tooltip';
	import { getLayout } from '#lib/primitives/layout/context';

	let {
		label,
		value,
		href,
		target,
		rel,
		active,
		disabled = false,
		onclick,
		children
	}: RailItemProps = $props();

	const layout = getLayout('Rail.Item');
	const isLink = $derived(href !== undefined);
	const onSection = $derived(
		(isLink ? undefined : active) ?? (value !== undefined && layout.section === value)
	);
	const shown = $derived(onSection && layout.navOpen);
	const ariaCurrent = $derived(isLink && active === true ? 'page' : undefined);
	const ariaPressed = $derived(isLink || value === undefined ? undefined : shown);
	const ariaExpanded = $derived(isLink && value !== undefined ? shown : undefined);
	const ariaControls = $derived(value === undefined ? undefined : layout.sidebarId);
	const selected = $derived(ariaCurrent !== undefined || shown);

	function select(event: MouseEvent): void {
		const onPage = active === true;
		onclick?.(event);
		if (value === undefined) return;
		if ((isLink && !onPage) || layout.sidebarId === undefined) {
			layout.section = value;
			return;
		}

		const closing = layout.navOpen && layout.section === value;
		layout.section = value;
		layout.navOpen = !closing;
	}
</script>

<li>
	<Tooltip placement="right">
		{#snippet trigger()}
			{#if href !== undefined}
				<Button
					{href}
					{target}
					{rel}
					{disabled}
					icon
					data-part="layout-button"
					class="bd-layout-icon"
					variant={selected ? 'primary' : 'outline'}
					aria-label={label}
					aria-current={ariaCurrent}
					aria-expanded={ariaExpanded}
					aria-controls={ariaControls}
					onclick={select}
				>
					{@render children?.()}
				</Button>
			{:else}
				<Button
					{disabled}
					icon
					data-part="layout-button"
					class="bd-layout-icon"
					variant={selected ? 'primary' : 'outline'}
					aria-label={label}
					aria-pressed={ariaPressed}
					aria-controls={ariaControls}
					onclick={select}
				>
					{@render children?.()}
				</Button>
			{/if}
		{/snippet}
		{label}
	</Tooltip>
</li>

<style>
	@layer bd.components {
		li {
			display: flex;
			justify-content: center;
		}
	}
</style>
