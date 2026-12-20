<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	/**
	 * Props of `Navbar.Root`, a bar of two to five destinations meant for the bottom of a mobile
	 * screen: each `Navbar.Item` takes an equal share of the width with its icon above its label.
	 * Also accepts any `<nav>` attribute.
	 *
	 * @example
	 * ```svelte
	 * <script lang="ts">
	 * 	import { Navbar } from 'brutal-diamond';
	 *
	 * 	let value = $state('home');
	 * <\/script>
	 *
	 * <Navbar.Root label="Main" bind:value fixed>
	 * 	<Navbar.Item href="/" value="home">
	 * 		{#snippet icon()}<svg viewBox="0 0 24 24"><path d="M4 11l8-7 8 7v9H4z" /></svg>{/snippet}
	 * 		Home
	 * 	</Navbar.Item>
	 * 	<Navbar.Item href="/search" value="search">
	 * 		{#snippet icon()}<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7" /></svg>{/snippet}
	 * 		Search
	 * 	</Navbar.Item>
	 * 	<Navbar.Item href="/inbox" value="inbox" disabled>
	 * 		{#snippet icon()}<svg viewBox="0 0 24 24"><path d="M4 6h16v12H4z" /></svg>{/snippet}
	 * 		Inbox
	 * 	</Navbar.Item>
	 * </Navbar.Root>
	 * ```
	 */
	export type NavbarRootProps = Omit<HTMLAttributes<HTMLElement>, 'aria-label'> & {
		/** Accessible name of the navigation landmark. */
		label: string;
		/**
		 * Pins the bar to the bottom of the viewport, above the home indicator of phones. The page
		 * needs bottom padding of its own to keep its content clear of the bar. Defaults to `false`.
		 */
		fixed?: boolean;
		/** Value of the selected item; clicking an item with a `value` selects it. Bindable. */
		value?: string;
		/** The `Navbar.Item`s. */
		children?: Snippet;
	};
</script>

<script lang="ts">
	import { setContext } from 'svelte';

	import { NAVBAR, type NavbarContext } from './context';

	let {
		label,
		fixed = false,
		value = $bindable(),
		id,
		class: className,
		children,
		...rest
	}: NavbarRootProps = $props();

	setContext<NavbarContext>(NAVBAR, {
		get value() {
			return value;
		},
		set value(next) {
			value = next;
		}
	});

	const generated = $props.id();
	const navbarId = $derived(id ?? `bd-layout-navbar-${generated}`);
</script>

<nav {...rest} id={navbarId} class={['navbar', { fixed }, className]} aria-label={label}>
	<ul role="list">
		{@render children?.()}
	</ul>
</nav>

<style>
	@layer bd.components {
		.navbar {
			box-sizing: border-box;
			inline-size: 100%;
			padding-block-end: env(safe-area-inset-bottom, 0);
			background: var(--navbar-bg);
			color: var(--navbar-fg);
			border-block-start: var(--navbar-border);
			box-shadow: var(--navbar-shadow);
		}

		.navbar.fixed {
			position: fixed;
			inset-inline: 0;
			inset-block-end: 0;
			z-index: 10;
		}

		ul {
			display: flex;
			margin: 0;
			padding: 0;
			list-style: none;
		}
	}
</style>
