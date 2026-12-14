<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { HTMLAnchorAttributes } from 'svelte/elements';

	/**
	 * Props of `Rail.Item`, one icon entry of a `Rail.Root`. With a `value` it selects the
	 * sidebar section of that name; with an `href` it is a link. Its `label` names the item and
	 * shows in a tooltip.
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
		/** Marks the item as the current one. Defaults to whether its `value` is the rail's. */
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
	const current = $derived(active ?? (value !== undefined && layout.section === value));
	const ariaCurrent = $derived(current ? (href === undefined ? 'true' : 'page') : undefined);

	function select(event: MouseEvent): void {
		onclick?.(event);
		if (value !== undefined) layout.section = value;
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
					class="bd-layout-icon"
					variant={current ? 'primary' : 'outline'}
					aria-label={label}
					aria-current={ariaCurrent}
					onclick={select}
				>
					{@render children?.()}
				</Button>
			{:else}
				<Button
					{disabled}
					icon
					class="bd-layout-icon"
					variant={current ? 'primary' : 'outline'}
					aria-label={label}
					aria-current={ariaCurrent}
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
