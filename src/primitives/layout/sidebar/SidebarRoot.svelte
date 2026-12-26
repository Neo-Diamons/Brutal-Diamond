<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	/**
	 * Props of `Sidebar.Root`, the wide `<nav>` panel. Next to a `Rail.Root` it shows only the
	 * `Sidebar.Section` that matches the rail's value; alone it shows its content. On a shell narrower
	 * than `--layout-breakpoint` (`40rem`) it floats over the main content, next to the rail, instead of pushing it aside; with a
	 * `Navbar.Root` in the shell it opens in a full-height `Sheet` above the navbar instead. Also
	 * accepts any `<nav>` attribute.
	 *
	 * @example
	 * ```svelte
	 * <script lang="ts">
	 * 	import { Input, List, Shell, Sidebar } from 'brutal-diamond';
	 *
	 * 	let open = $state(true);
	 * 	let query = $state('');
	 * <\/script>
	 *
	 * <Shell.Root>
	 * 	<Sidebar.Root bind:open label="Navigation">
	 * 		<Sidebar.Header>
	 * 			<Input type="search" aria-label="Search" placeholder="Search" bind:value={query} />
	 * 		</Sidebar.Header>
	 * 		<Sidebar.Content>
	 * 			<Sidebar.Group title="Mailboxes">
	 * 				<List.Root>
	 * 					<List.Item href="/inbox" active>Inbox</List.Item>
	 * 					<List.Item href="/sent">Sent</List.Item>
	 * 				</List.Root>
	 * 			</Sidebar.Group>
	 * 		</Sidebar.Content>
	 * 		<Sidebar.Footer>Signed in as Ada</Sidebar.Footer>
	 * 	</Sidebar.Root>
	 * 	<Shell.Main>Page content.</Shell.Main>
	 * </Shell.Root>
	 * ```
	 */
	export type SidebarRootProps = Omit<HTMLAttributes<HTMLElement>, 'aria-label'> & {
		/** Accessible name of the sidebar landmark. */
		label: string;
		/**
		 * Whether the sidebar is expanded. Bindable. Defaults to the `open` of the `Shell.Root`, else
		 * `true`. Set it on the `Shell.Root` instead to render the rail right on the server.
		 */
		open?: boolean;
		/** Parts of the sidebar: a `Sidebar.Header`, a `Sidebar.Content` and a `Sidebar.Footer`. */
		children?: Snippet;
	};
</script>

<script lang="ts">
	import { getContext, setContext, untrack } from 'svelte';

	import { getLayout, IN_SIDEBAR } from '#lib/primitives/layout/context';
	import Sheet from '#lib/primitives/sheet/Sheet.svelte';

	let {
		label,
		open = $bindable(),
		id,
		class: className,
		children,
		...rest
	}: SidebarRootProps = $props();

	const layout = getLayout('Sidebar.Root');

	if (getContext(IN_SIDEBAR)) {
		throw new Error(
			'Sidebar.Root cannot be nested in another Sidebar.Root: wrap the inner one in its own Shell.Root'
		);
	}
	setContext(IN_SIDEBAR, true);
	const generated = $props.id();
	const sidebarId = $derived(id ?? `bd-layout-sidebar-${generated}`);

	const unregister = layout.register('sidebar', () => sidebarId);
	$effect(() => unregister);

	if (open !== undefined) layout.navOpen = open;
	let synced = untrack(() => open);

	$effect.pre(() => {
		if (open === undefined || open === synced) return;

		synced = open;
		layout.navOpen = open;
	});

	$effect(() => {
		synced = layout.navOpen;
		open = synced;
	});

	const collapsed = $derived(!layout.navOpen);

	let host = $state<HTMLDivElement>();
	let slot = $state<HTMLDivElement>();
	let navElement = $state<HTMLElement>();

	let focusedBeforeMove: HTMLElement | undefined;

	function inside(): HTMLElement | undefined {
		const active = document.activeElement;
		return navElement?.contains(active) ? (active as HTMLElement) : undefined;
	}

	$effect.pre(() => {
		void layout.sheet;
		focusedBeforeMove = untrack(inside);
	});

	$effect(() => {
		if (!host || !navElement) return;

		const target = slot ?? host;
		if (navElement.parentElement === target) return;

		const focused = focusedBeforeMove ?? inside();
		focusedBeforeMove = undefined;
		target.appendChild(navElement);
		if (focused?.isConnected && document.activeElement !== focused) {
			focused.focus({ preventScroll: true });
		}
	});
</script>

{#snippet panel()}
	<nav
		{...rest}
		bind:this={navElement}
		id={sidebarId}
		class={['sidebar', { sheeted: layout.sheet, narrow: layout.narrow }, className]}
		aria-label={label}
		data-state={collapsed ? 'closed' : 'open'}
		inert={collapsed}
	>
		<div class="inner">
			{@render children?.()}
		</div>
	</nav>
{/snippet}

<div bind:this={host} class="host">
	{@render panel()}
</div>

{#if layout.sheet}
	<Sheet {label} bind:open={layout.navOpen} full class="sidebar-sheet">
		<div bind:this={slot} class="slot"></div>
	</Sheet>
{/if}

<style>
	@layer bd.components {
		.host {
			display: contents;
		}

		:global(.sheet:has(> .sidebar-sheet)) {
			z-index: var(--sidebar-sheet-z-index, var(--sheet-z-index));
		}

		:global(.sheet.full > .panel.sidebar-sheet) {
			flex: var(--sidebar-sheet-flex, 0 1 auto);
			inline-size: var(--sidebar-sheet-inline-size, 100%);
			block-size: var(--sidebar-sheet-block-size, 100%);
			margin: var(--sidebar-sheet-margin, 0);
			border-inline: var(--sidebar-sheet-border, 0 none);
			border-block-end: var(--sidebar-sheet-border, 0 none);
			border-radius: var(--sidebar-sheet-radius, var(--sheet-radius, var(--radius)))
				var(--sidebar-sheet-radius, var(--sheet-radius, var(--radius)))
				var(--sidebar-sheet-radius, 0) var(--sidebar-sheet-radius, 0);
		}

		.slot {
			block-size: 100%;
			min-block-size: 0;
		}

		.sidebar {
			--layout-sidebar-full: var(--width-sidebar);
			--layout-sidebar-width: var(--layout-sidebar-full);
			--select-max-width: none;

			grid-column: 2;
			position: relative;
			z-index: 1;
			box-sizing: content-box;
			inline-size: var(--layout-sidebar-width);
			height: 100%;
			overflow: hidden;
			background: var(--layout-sidebar-bg);
			border-inline-end: var(--layout-border);
			box-shadow: var(--layout-shadow);
			transition:
				inline-size var(--motion-slide),
				visibility var(--motion-slide);
		}

		.sidebar:dir(rtl) {
			box-shadow: var(--layout-shadow-rtl);
		}

		.sidebar.sheeted {
			--layout-sidebar-full: 100%;

			position: static;
			inline-size: 100%;
			max-inline-size: none;
			border-inline-end-width: 0;
			box-shadow: none;
		}

		.sidebar.narrow:not(.sheeted) {
			--layout-sidebar-full: min(var(--width-sidebar), 100cqi);

			grid-column: 2 / -1;
			grid-row: 1;
			position: absolute;
			inset-block: 0;
			inset-inline-start: 0;
			z-index: 2;
			max-inline-size: calc(100% - 3 * var(--space-7));
		}

		.sidebar[data-state='closed'] {
			--layout-sidebar-width: 0;

			visibility: hidden;
			border-inline-end-width: 0;
			box-shadow: none;
		}

		@media (scripting: none) {
			:global(.layout[data-narrow]:has(> .navbar.shell) > div) .sidebar[data-state='open'] {
				--layout-sidebar-full: 100%;

				grid-column: 2 / -1;
				grid-row: 2;
				position: static;
				inline-size: auto;
				max-inline-size: none;
				height: auto;
				border-inline-end-width: 0;
				border-block-start: var(--layout-border);
				box-shadow: none;
			}
		}

		.inner {
			display: flex;
			flex-direction: column;
			box-sizing: border-box;
			inline-size: var(--layout-sidebar-full);
			height: 100%;
			overflow-y: auto;
		}

		.inner:focus-visible {
			outline: var(--outline-hidden);
		}

		.sidebar:has(.inner:focus-visible) {
			box-shadow: var(--shadow-focus);
		}

		.sidebar:has(.inner:focus-visible):dir(rtl) {
			box-shadow: var(--layout-focus-shadow-rtl);
		}
	}
</style>
