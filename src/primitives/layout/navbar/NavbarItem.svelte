<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { HTMLAnchorAttributes } from 'svelte/elements';

	/**
	 * Props of `Navbar.Item`, one destination of a `Navbar.Root`: a link with an `href`, else a
	 * button, with an icon above a short label, or an icon alone with a `label` for its accessible
	 * name. Also accepts any `<a>` attribute.
	 *
	 * @example
	 * ```svelte
	 * <script lang="ts">
	 * 	import { Navbar } from 'brutal-diamond';
	 * <\/script>
	 *
	 * <Navbar.Root label="Main" value="home">
	 * 	<Navbar.Item href="/" value="home">
	 * 		{#snippet icon()}<svg viewBox="0 0 24 24"><path d="M4 11l8-7 8 7v9H4z" /></svg>{/snippet}
	 * 		Home
	 * 	</Navbar.Item>
	 * 	<Navbar.Item value="search">
	 * 		{#snippet icon()}<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7" /></svg>{/snippet}
	 * 		Search
	 * 	</Navbar.Item>
	 * </Navbar.Root>
	 * ```
	 */
	export type NavbarItemProps = Omit<HTMLAnchorAttributes, 'href' | 'children'> & {
		/** Renders an `<a>` pointing to this URL instead of a `<button>`. */
		href?: string;
		/** Value selected in the `Navbar.Root` when this item is clicked. */
		value?: string;
		/** Marks the item as the current one. Defaults to whether its `value` is the navbar's. */
		active?: boolean;
		/** Disables the item. Defaults to `false`. */
		disabled?: boolean;
		/** Accessible name of an item that has an icon but no text. Required then; ignored otherwise. */
		label?: string;
		/** Icon shown above the label, or alone when there is no label; hidden from assistive technology. */
		icon?: Snippet;
		/** Short label of the item. */
		children?: Snippet;
	};
</script>

<script lang="ts">
	import { getNavbar } from './context';

	let {
		href,
		value,
		active,
		label,
		disabled = false,
		icon,
		class: className,
		children,
		onclick,
		...rest
	}: NavbarItemProps = $props();

	const navbar = getNavbar('Navbar.Item');
	const iconOnly = $derived(icon !== undefined && children === undefined);
	const current = $derived(active ?? (value !== undefined && navbar.value === value));

	const ariaCurrent = $derived(current ? (href === undefined ? 'true' : 'page') : undefined);

	function handleClick(
		event: MouseEvent & { currentTarget: EventTarget & HTMLAnchorElement }
	): void {
		if (disabled) {
			event.preventDefault();
			event.stopImmediatePropagation();
			return;
		}

		onclick?.(event);
		if (value === undefined) return;

		navbar.value = value;
	}
</script>

<li>
	<svelte:element
		this={href === undefined ? 'button' : 'a'}
		{...rest}
		{href}
		type={href === undefined ? 'button' : undefined}
		disabled={href === undefined && disabled ? true : undefined}
		class={['item', { 'icon-only': iconOnly }, className]}
		aria-label={iconOnly ? label : undefined}
		aria-current={ariaCurrent}
		aria-disabled={disabled ? 'true' : undefined}
		tabindex={disabled && href !== undefined ? -1 : undefined}
		onclick={handleClick}
	>
		{#if icon}
			<span class="icon" aria-hidden="true">{@render icon()}</span>
		{/if}
		{#if children}
			<span class="label">{@render children()}</span>
		{/if}
	</svelte:element>
</li>

<style>
	@layer bd.components {
		li {
			display: flex;
			flex: 1 1 0;
			min-inline-size: 0;
		}

		.item {
			position: relative;
			z-index: 0;
			box-sizing: border-box;
			display: flex;
			flex: 1;
			min-inline-size: 0;
			flex-direction: column;
			align-items: center;
			justify-content: center;
			gap: var(--navbar-item-gap);
			min-block-size: var(--navbar-item-min-height);
			padding: var(--navbar-item-padding);
			font: var(--navbar-item-font);
			font-size: var(--navbar-item-font-size);
			text-transform: var(--text-transform);
			text-decoration: none;
			color: var(--navbar-item-fg);
			background: none;
			border-block: 0;
			border-inline: var(--navbar-item-border);
			border-radius: var(--navbar-item-radius, var(--radius));
			margin: var(--navbar-item-margin, 0);
			outline: var(--outline-hidden);
			cursor: pointer;
		}

		@media (hover: hover) {
			.item:hover {
				background: var(--navbar-item-hover-bg);
			}
		}

		.item:focus-visible {
			outline: var(--outline-focus);
			outline-offset: var(--outline-inset-offset);
		}

		.item[aria-current] {
			z-index: 1;
			background: var(--navbar-item-current-bg);
			color: var(--navbar-item-current-fg);
			border-inline: var(--navbar-item-current-border);
		}

		:global(li:has(> .item[aria-current]) + li > .item[aria-current]) {
			border-inline-start-color: transparent;
		}

		.item[aria-disabled='true'] {
			opacity: 0.5;
			cursor: not-allowed;
			background: none;
		}

		.item.icon-only {
			min-block-size: var(--navbar-item-icon-only-min-height);
		}

		.icon {
			display: inline-flex;
		}

		.icon > :global(svg) {
			inline-size: var(--navbar-item-icon-size);
			block-size: var(--navbar-item-icon-size);
			fill: currentColor;
		}

		.label {
			max-inline-size: 100%;
			overflow: hidden;
			text-overflow: ellipsis;
			white-space: nowrap;
		}
	}
</style>
