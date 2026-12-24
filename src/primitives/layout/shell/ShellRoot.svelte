<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	/**
	 * Props of `Shell.Root`, the app shell that places a rail, a sidebar and the main content side
	 * by side. It fills the height of its parent and shares its state with the other layout parts,
	 * each of which also works without the others.
	 * Shells nest: each one keeps its own state and width, and an open floating sidebar makes the
	 * whole main content around it inert, an inner shell included.
	 *
	 * @example
	 * ```svelte
	 * <script lang="ts">
	 * 	import { Rail, Shell, Sidebar } from 'brutal-diamond';
	 *
	 * 	let section = $state('inbox');
	 * 	let navOpen = $state(true);
	 * <\/script>
	 *
	 * <div style="height: 100vh">
	 * 	<Shell.Root>
	 * 		<Rail.Root bind:value={section} label="Sections">
	 * 			<Rail.Header><Sidebar.Toggle /></Rail.Header>
	 * 			<Rail.Item value="inbox" label="Inbox">I</Rail.Item>
	 * 			<Rail.Item value="projects" label="Projects">P</Rail.Item>
	 * 		</Rail.Root>
	 * 		<Sidebar.Root bind:open={navOpen} label="Navigation">
	 * 			<Sidebar.Content>
	 * 				<Sidebar.Section value="inbox">Inbox links</Sidebar.Section>
	 * 				<Sidebar.Section value="projects">Project links</Sidebar.Section>
	 * 			</Sidebar.Content>
	 * 		</Sidebar.Root>
	 * 		<Shell.Main>Page content.</Shell.Main>
	 * 	</Shell.Root>
	 * </div>
	 * ```
	 */
	export type ShellRootProps = HTMLAttributes<HTMLDivElement> & {
		/**
		 * Whether the sidebar starts open, which a rail rendered before it also needs on the server.
		 * A `Sidebar.Root` follows it unless given its own `open`. Defaults to `true`.
		 */
		open?: boolean;
		/**
		 * The layout parts: `Rail.Root`, `Sidebar.Root`, `Shell.Main` and an optional `Navbar.Root` shown
		 * in place of the rail on a narrow shell.
		 */
		children?: Snippet;
	};
</script>

<script lang="ts">
	import { setContext, tick, untrack } from 'svelte';

	import {
		IN_SIDEBAR,
		LAYOUT,
		type LayoutContext,
		type LayoutRegion
	} from '#lib/primitives/layout/context';

	let { open = true, class: className, children, ...rest }: ShellRootProps = $props();

	let section = $state<string | undefined>();
	let navOpen = $state(untrack(() => open));
	let regions = $state.raw<Partial<Record<LayoutRegion, { id?: () => string }>>>({});

	let openBeforeSheet: boolean | undefined;

	function register(region: LayoutRegion, id?: () => string): () => void {
		const entry = { id };
		untrack(() => (regions = { ...regions, [region]: entry }));

		return function unregister() {
			if (regions[region] !== entry) return;

			const kept = Object.entries(regions).filter(([name]) => name !== region);
			regions = Object.fromEntries(kept);
		};
	}

	let layoutElement = $state<HTMLDivElement>();
	let scrimElement = $state<HTMLButtonElement>();

	let narrow = $state(false);
	const sheet = $derived(narrow && regions.navbar !== undefined);
	const floating = $derived(narrow && navOpen && regions.sidebar !== undefined);

	$effect(() => {
		if (!layoutElement) return;

		const element = layoutElement;
		const limit = () => 40 * parseFloat(getComputedStyle(document.documentElement).fontSize);
		const measure = () => (narrow = parseFloat(getComputedStyle(element).width) < limit());
		const observer = new ResizeObserver(measure);
		measure();
		observer.observe(element);

		return () => observer.disconnect();
	});

	$effect(() => {
		if (sheet) {
			untrack(() => {
				openBeforeSheet ??= navOpen;
				navOpen = false;
			});
			return;
		}
		if (openBeforeSheet === undefined) return;

		const before = openBeforeSheet;
		openBeforeSheet = undefined;
		untrack(() => (navOpen = navOpen || before));
	});

	let wasOpen = untrack(() => navOpen);

	$effect(() => {
		const opened = navOpen && !wasOpen;
		wasOpen = navOpen;
		if (!opened || !narrow || sheet) return;

		const element = layoutElement;
		if (!element?.contains(document.activeElement)) return;

		let frame = 0;
		let tries = 0;
		const focusIn = () => {
			const sidebar = element.querySelector<HTMLElement>('.sidebar');
			const target = sidebar?.querySelector<HTMLElement>(
				'a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"])'
			);
			target?.focus();
			if (sidebar?.contains(document.activeElement) || ++tries > 30) return;
			frame = requestAnimationFrame(focusIn);
		};
		frame = requestAnimationFrame(focusIn);

		return () => cancelAnimationFrame(frame);
	});

	function closeFloating(event: KeyboardEvent): void {
		if (event.key !== 'Escape' || event.defaultPrevented || !navOpen) return;
		if (!layoutElement?.contains(event.target as Node | null)) return;
		if (!scrimElement || getComputedStyle(scrimElement).display === 'none') return;

		event.preventDefault();
		closeSidebar();
	}

	function closeSidebar(): void {
		const element = layoutElement;
		const sidebar = element?.querySelector('.sidebar');
		const active = document.activeElement;
		const restore = sidebar?.contains(active) || active === scrimElement;

		navOpen = false;
		if (!restore || !element || !sidebar) return;

		void tick().then(() => {
			const openers = element.querySelectorAll<HTMLElement>(`[aria-controls="${sidebar.id}"]`);
			const opener = [...openers].find((candidate) => candidate.checkVisibility());
			opener?.focus();
		});
	}

	setContext(IN_SIDEBAR, false);

	setContext<LayoutContext>(LAYOUT, {
		get section() {
			return section;
		},
		set section(next) {
			section = next;
		},
		get navOpen() {
			return navOpen;
		},
		set navOpen(next) {
			navOpen = next;
		},
		get hasRail() {
			return regions.rail !== undefined;
		},
		get sheet() {
			return sheet;
		},
		get floating() {
			return floating;
		},
		get sidebarId() {
			return regions.sidebar?.id?.();
		},
		get controlsId() {
			return (regions.sidebar ?? regions.rail)?.id?.();
		},
		register
	});
</script>

<svelte:window onkeydown={closeFloating} />

<div
	bind:this={layoutElement}
	class={['layout', className]}
	data-sheet={sheet ? '' : undefined}
	{...rest}
>
	{@render children?.()}
	<button
		bind:this={scrimElement}
		type="button"
		class="scrim"
		tabindex="-1"
		aria-hidden="true"
		onclick={closeSidebar}
	></button>
</div>

<style>
	@layer bd.components {
		.layout {
			container: bd-shell / inline-size;
			position: relative;
			display: grid;
			grid-template-columns: auto auto minmax(0, 1fr);
			grid-template-rows: minmax(0, 1fr);
			height: 100%;
			min-height: 0;
			background: var(--layout-bg);
			color: var(--color-ink);
			font: var(--font-body);
		}

		.scrim {
			display: none;
			grid-column: 2 / -1;
			grid-row: 1;
			position: absolute;
			inset: 0;
			z-index: 1;
			padding: 0;
			border: 0;
			background: var(--layout-scrim-bg);
			cursor: default;
		}

		@container bd-shell (width < 40rem) {
			.layout:has(> :global(div > .sidebar[data-state='open'])) > .scrim {
				display: block;
			}
		}

		.layout[data-sheet] > .scrim {
			display: none;
		}

		@media (scripting: enabled) {
			@container bd-shell (width < 40rem) {
				.layout:has(> :global(.navbar.shell)):not([data-sheet]) > .scrim,
				.layout:has(> :global(.navbar.shell)):not([data-sheet]) > :global(div > .sidebar) {
					display: none;
				}
			}
		}

		:global(.btn.icon.bd-layout-icon) {
			--padding-icon: var(--layout-icon-padding);

			--button-outline-fg: var(--layout-rail-fg);
			--button-outline-hover-bg: var(--layout-rail-hover-bg);
			--button-outline-hover-fg: var(--layout-rail-hover-fg);

			font-size: var(--layout-icon-size);
		}

		:global(.btn.icon.bd-layout-icon.primary) {
			background-color: var(--layout-rail-current-bg, var(--button-primary-bg));
			color: var(--layout-rail-current-fg, var(--button-primary-fg));
		}
	}
</style>
