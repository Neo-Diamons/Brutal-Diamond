<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { HTMLAnchorAttributes, HTMLAttributes } from 'svelte/elements';

	/**
	 * Props of `NavList.Item`, one row of a `NavList.Group`: a link when `href` is set and a button
	 * otherwise. Also accepts any global HTML attribute.
	 *
	 * @example
	 * ```svelte
	 * <script lang="ts">
	 * 	import { NavList } from 'brutal-diamond';
	 * <\/script>
	 *
	 * <NavList.Root label="Settings">
	 * 	<NavList.Group>
	 * 		<NavList.Item href="/network" value="Home">
	 * 			{#snippet icon()}
	 * 				<svg viewBox="0 0 24 24" width="20" height="20"><circle cx="12" cy="12" r="9" /></svg>
	 * 			{/snippet}
	 * 			Network
	 * 		</NavList.Item>
	 * 	</NavList.Group>
	 * </NavList.Root>
	 * ```
	 */
	export type NavListItemProps = HTMLAttributes<HTMLElement> & {
		/** Icon shown before the label. Hidden from assistive technology. */
		icon?: Snippet;
		/** Secondary line shown under the label. */
		description?: string;
		/** Current setting shown at the end of the row. */
		value?: string;
		/** Shows an arrow at the end of the row. Defaults to `true` with `href`, `false` without. */
		chevron?: boolean;
		/** Marks the item as the current page. Defaults to `false`. */
		active?: boolean;
		/** Renders an `<a>` pointing to this URL instead of a `<button>`. */
		href?: string;
		/** Browsing context of the link. Only used with `href`. */
		target?: HTMLAnchorAttributes['target'];
		/** Relationship of the link to its target. Only used with `href`. */
		rel?: HTMLAnchorAttributes['rel'];
		/** Colours the icon and label for an action that deletes or removes. Defaults to `false`. */
		destructive?: boolean;
		/**
		 * Disables the item. A link gets `aria-disabled`, leaves the tab order and stops navigating.
		 * Defaults to `false`.
		 */
		disabled?: boolean;
		/** Label of the row. */
		children?: Snippet;
	};
</script>

<script lang="ts">
	let {
		icon,
		description,
		value,
		chevron,
		active = false,
		href,
		destructive = false,
		disabled = false,
		class: className,
		children,
		...rest
	}: NavListItemProps = $props();

	const isLink = $derived(href !== undefined);
	const showChevron = $derived(chevron ?? isLink);
	const linkState = $derived(
		isLink && disabled ? { 'aria-disabled': true, tabindex: -1, onclickcapture: block } : undefined
	);

	/** Stops a disabled link from navigating or reaching the consumer's `onclick`. */
	function block(event: MouseEvent): void {
		event.preventDefault();
		event.stopImmediatePropagation();
	}
</script>

<li>
	<svelte:element
		this={isLink ? 'a' : 'button'}
		role={isLink ? 'link' : 'button'}
		type={isLink ? undefined : 'button'}
		disabled={isLink ? undefined : disabled}
		{href}
		class={['row', { destructive }, className]}
		aria-current={active ? 'page' : undefined}
		{...rest}
		{...linkState}
	>
		{#if icon}
			<span class="icon" aria-hidden="true">{@render icon()}</span>
		{/if}
		<span class="text">
			<span class="label">{@render children?.()}</span>
			{#if description}
				<span class="description">{description}</span>
			{/if}
		</span>
		{#if value}
			<bdi class="value">{value}</bdi>
		{/if}
		{#if showChevron}
			<svg
				class="chevron"
				viewBox="0 0 24 24"
				aria-hidden="true"
				fill="none"
				stroke="currentColor"
				stroke-width="3"
			>
				<path d="m9 6 6 6-6 6" />
			</svg>
		{/if}
	</svelte:element>
</li>

<style>
	@layer bd.components {
		li {
			display: flex;
			min-width: 0;
		}

		.row {
			display: flex;
			flex: 1;
			align-items: center;
			gap: var(--gap-md);
			min-width: 0;
			min-height: var(--nav-list-item-min-height);
			padding: var(--padding-item);
			background: transparent;
			border: 0;
			color: inherit;
			font: var(--font-field);
			text-align: start;
			text-decoration: none;
			cursor: pointer;
			outline: var(--outline-hidden);
			outline-offset: var(--outline-inset-offset);
			transition: background-color var(--duration-state) ease;
		}

		.row:focus-visible {
			outline: var(--outline-focus);
			outline-offset: var(--outline-inset-offset);
		}

		.row:not(:disabled, [aria-disabled='true']):hover {
			background: var(--nav-list-item-hover-bg);
		}

		.row:not(:disabled, [aria-disabled='true']):active {
			background: var(--nav-list-item-pressed-bg);
		}

		.destructive:not([aria-current='page'], :disabled, [aria-disabled='true']) :is(.icon, .label) {
			color: var(--nav-list-item-destructive-fg);
		}

		.row[aria-current='page']:not(:disabled, [aria-disabled='true']) {
			background: var(--nav-list-item-current-bg);
			color: var(--nav-list-item-current-fg);
		}

		.row[aria-current='page']:focus-visible {
			outline-color: currentColor;
		}

		.row:is(:disabled, [aria-disabled='true']) {
			background: var(--bg-disabled);
			color: var(--color-disabled);
			cursor: not-allowed;
		}

		.icon {
			display: inline-flex;
			flex-shrink: 0;
			font-size: var(--font-size-lg);
		}

		.text {
			flex: 1;
			min-width: 0;
			display: flex;
			flex-direction: column;
			gap: var(--space-1);
			overflow-wrap: anywhere;
		}

		.description {
			font: var(--font-body);
			font-size: var(--font-size-xs);
		}

		.value {
			max-width: 50%;
			overflow-wrap: anywhere;
			text-align: end;
		}

		.description,
		.value,
		.chevron {
			color: var(--color-muted);
		}

		.row:is([aria-current='page'], :disabled, [aria-disabled='true'])
			:is(.description, .value, .chevron) {
			color: inherit;
		}

		.chevron {
			flex-shrink: 0;
			width: var(--icon-size-md);
			height: var(--icon-size-md);
		}

		.chevron:dir(rtl) {
			transform: scaleX(-1);
		}
	}
</style>
