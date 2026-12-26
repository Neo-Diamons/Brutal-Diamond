<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { HTMLAnchorAttributes } from 'svelte/elements';

	/**
	 * Props of `List.Item`, rendered as a link when `href` is set and as a button otherwise.
	 *
	 * @example
	 * ```svelte
	 * <script lang="ts">
	 * 	import { List } from 'brutal-diamond';
	 * <\/script>
	 *
	 * <List.Root>
	 * 	<List.Item badge="3" description="Unread messages" href="/inbox">Inbox</List.Item>
	 * </List.Root>
	 * ```
	 */
	export type ListItemProps = {
		/** Short text shown in a badge; replaces the number of an ordered list. */
		badge?: string;
		/** Secondary line shown under the content. */
		description?: string;
		/** Marks the item as the current one. Defaults to `false`. */
		active?: boolean;
		/** Renders an `<a>` pointing to this URL instead of a `<button>`. */
		href?: string;
		/** Browsing context of the link, only used with `href`. */
		target?: HTMLAnchorAttributes['target'];
		/** Relationship of the link to its target, only used with `href`. */
		rel?: HTMLAnchorAttributes['rel'];
		/**
		 * Disables the item. A link gets `aria-disabled`, leaves the tab order and stops navigating.
		 * Defaults to `false`.
		 */
		disabled?: boolean;
		/** Called when the item is clicked. */
		onclick?: (event: MouseEvent) => void;
		/** Main content of the item. */
		children?: Snippet;
	};
</script>

<script lang="ts">
	import { getContext } from 'svelte';

	import { Button } from '#lib/primitives/button';
	import { Caption } from '#lib/primitives/typography';
	import { LIST, type ListContext } from './context';

	let {
		badge,
		description,
		active = false,
		href,
		target,
		rel,
		disabled = false,
		onclick,
		children
	}: ListItemProps = $props();

	const list = getContext<ListContext | undefined>(LIST);
	const numbered = $derived(list?.ordered ?? false);
</script>

{#snippet body()}
	{#if badge}
		<span class="badge"><Caption>{badge}</Caption></span>
	{:else if numbered}
		<span class="badge number"></span>
	{/if}
	<span class="text">
		<span class="content">{@render children?.()}</span>
		{#if description}
			<span class="description">{description}</span>
		{/if}
	</span>
{/snippet}

<li class={{ numbered }}>
	{#if href}
		<Button
			variant="outline"
			data-part="list-item"
			class={['item', { active }]}
			{href}
			{target}
			{rel}
			{disabled}
			aria-current={active ? 'page' : undefined}
			{onclick}
		>
			{@render body()}
		</Button>
	{:else}
		<Button
			variant="outline"
			data-part="list-item"
			class={['item', { active }]}
			aria-pressed={active}
			{disabled}
			{onclick}
		>
			{@render body()}
		</Button>
	{/if}
</li>

<style>
	@layer bd.components {
		li > :global(.item) {
			--button-outline-bg: var(--list-item-bg, var(--bg-main));
			display: flex;
			gap: var(--gap-md);
			justify-content: flex-start;
			width: 100%;
			padding: var(--padding-item);
			font: var(--font-field);
			text-align: start;
			text-transform: none;
			border: var(--list-item-border, var(--border-md));
		}

		li > :global(.item.active) {
			--button-outline-hover-bg: var(--list-current, var(--bg-primary));
			--button-outline-pressed-bg: var(--list-current, var(--bg-primary));
			--button-outline-fg: var(--list-current-fg, var(--color-on-primary, var(--color-on-accent)));
			--button-outline-hover-fg: var(
				--list-current-fg,
				var(--color-on-primary, var(--color-on-accent))
			);
		}

		li > :global(.item.active:not(:is(:disabled, [aria-disabled='true']))) {
			background: var(--list-current, var(--bg-primary));
			border: var(--list-current-border, var(--list-item-border, var(--border-md)));
		}

		.badge {
			flex-shrink: 0;
			order: var(--list-badge-order);

			background: var(--list-badge-bg);
			color: var(--list-badge-fg);

			border: var(--list-badge-border);
			box-shadow: var(--shadow-badge);

			padding: var(--list-badge-padding);
		}

		.numbered {
			counter-increment: bd-list-item;
		}

		.number::before {
			content: counter(bd-list-item);
			font: var(--font-caption);
		}

		.text {
			flex: 1;
			min-width: 0;

			display: flex;
			flex-direction: column;
			gap: var(--space-1);
		}

		.content,
		.description {
			overflow-wrap: anywhere;
		}

		.content {
			display: var(--list-content-display, inline);
			align-items: var(--list-content-align, normal);
			gap: var(--list-content-gap, normal);
		}

		.content:has(> :global(:is(svg, img))) {
			display: var(--list-content-display, flex);
			align-items: var(--list-content-align, center);
			gap: var(--list-content-gap, var(--gap-sm));
		}

		.content > :global(svg) {
			flex-shrink: 0;
		}

		.description {
			font: var(--font-body);
			font-size: var(--font-size-xs);
		}

		:global(.item.active) .badge {
			background: var(--list-badge-active-bg, var(--color-ink));
			color: var(--list-badge-active-fg, var(--list-current, var(--bg-primary)));
		}
	}
</style>
