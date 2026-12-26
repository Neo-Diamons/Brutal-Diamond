<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	/**
	 * Props of `Shell.Root`, the app shell that places a rail, a sidebar and the main content side
	 * by side. It fills the height of its parent and shares its state with the other layout parts,
	 * each of which also works without the others.
	 * It counts as narrow below `--layout-breakpoint` (`40rem` by default), which you can set on the
	 * shell or any ancestor; every layout part follows it.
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
	export type ShellRootProps = Omit<HTMLAttributes<HTMLDivElement>, 'children'> & {
		/**
		 * Whether the sidebar starts open, which a rail rendered before it also needs on the server.
		 * A `Sidebar.Root` follows it unless given its own `open`. Defaults to `true`.
		 */
		open?: boolean;
		/**
		 * Whether the shell is narrower than `--layout-breakpoint`. Bindable; the value you pass is the
		 * start, which the server cannot measure, and the browser takes over once the page is
		 * interactive. Defaults to `false`.
		 */
		narrow?: boolean;
		/**
		 * The layout parts: `Rail.Root`, `Sidebar.Root`, `Shell.Main` and an optional `Navbar.Root` shown
		 * in place of the rail on a narrow shell.
		 */
		children?: Snippet<[{ narrow: boolean }]>;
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
	import { trackNarrow } from '#lib/utils/narrow/narrow';
	import { provideNarrow } from '#lib/utils/narrow/narrow-context';

	let {
		open = true,
		narrow = $bindable(false),
		class: className,
		children,
		...rest
	}: ShellRootProps = $props();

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

	const sheet = $derived(narrow && regions.navbar !== undefined);
	let interactive = $state(false);
	const floating = $derived(interactive && narrow && navOpen && regions.sidebar !== undefined);

	provideNarrow(() => narrow);
	const measure = trackNarrow('--layout-breakpoint', (value) => {
		narrow = value;
		interactive = true;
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
		get narrow() {
			return narrow;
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
	data-narrow={narrow ? '' : undefined}
	data-sheet={sheet ? '' : undefined}
	{@attach measure}
	{...rest}
>
	{@render children?.({ narrow })}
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
	@property --bd-sheet-away {
		syntax: '<number>';
		inherits: false;
		initial-value: 0;
	}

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

		.layout[data-narrow]:has(> :global(div > .sidebar[data-state='open'])) > .scrim {
			display: block;
		}

		.layout[data-sheet] > .scrim {
			display: none;
		}

		.layout[data-narrow]:has(> :global(.navbar.shell)) > :global(.main)::after {
			content: var(--navbar-clearance-content, none);
			display: block;
			block-size: var(--navbar-clearance, 0);
		}

		.layout[data-sheet] > :global(.sheet:not(.fixed, :has(> .sidebar-sheet))) {
			z-index: var(--sidebar-sheet-z-index, var(--sheet-z-index));
		}

		.layout[data-sheet] > :global(.sheet:not(.fixed, :has(> .sidebar-sheet)) > .panel) {
			margin-block-end: var(--navbar-clearance, 0);
		}

		.layout[data-sheet] > :global(.sheet:not(.fixed) > .panel) {
			transform: translateY(calc(var(--bd-sheet-away) * 100%));
			clip-path: inset(-100% -100% calc(var(--bd-sheet-away) * 100%));
			transition:
				--bd-sheet-away var(--motion-slide),
				visibility var(--sheet-visibility-duration);
		}

		.layout[data-sheet] > :global(.sheet:not(.fixed) > .panel[inert]) {
			--bd-sheet-away: 1;

			transition:
				--bd-sheet-away var(--motion-slide),
				visibility var(--motion-slide);
		}

		@media (scripting: none) {
			.layout[data-narrow]:has(> :global(.navbar.shell)) {
				grid-template-rows: auto auto auto;
				align-content: start;
				height: auto;
				min-height: 100%;
			}

			.layout[data-narrow]:has(> :global(.navbar.shell)) > :global(.rail) {
				grid-row: 1 / span 2;
			}

			.layout[data-narrow]:has(> :global(.navbar.shell)) > :global(.main) {
				grid-row: 1;
			}

			.layout[data-narrow]:has(> :global(.navbar.shell)) > :global(.navbar) {
				grid-row: 3;
				position: static;
			}

			.layout[data-narrow]:has(> :global(.navbar.shell)):has(
					> :global(div > .sidebar[data-state='open'])
				)
				> .scrim {
				display: none;
			}
		}

		:global(.btn.icon.bd-layout-icon) {
			--button-square-size: auto;

			--button-outline-fg: var(--layout-rail-fg);
			--button-outline-hover-bg: var(--layout-rail-hover-bg);
			--button-outline-hover-fg: var(--layout-rail-hover-fg);

			padding: var(--layout-icon-padding);
			font-size: var(--layout-icon-size);
		}

		:global(.btn.icon.bd-layout-icon.primary) {
			background-color: var(--layout-rail-current-bg, var(--button-primary-bg));
			color: var(--layout-rail-current-fg, var(--button-primary-fg));
		}
	}
</style>
