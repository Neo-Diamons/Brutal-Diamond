<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	/**
	 * Props of `Shell.Root`, the app shell that places a rail, a sidebar and the main content side
	 * by side. It fills the height of its parent and shares its state with the other layout parts,
	 * each of which also works without the others.
	 *
	 * @example
	 * ```svelte
	 * <script lang="ts">
	 * 	import { Rail, Shell, Sidebar } from 'brutal-diamond';
	 *
	 * 	let section = $state('inbox');
	 * 	let sidebarOpen = $state(true);
	 * <\/script>
	 *
	 * <div style="height: 100vh">
	 * 	<Shell.Root>
	 * 		<Rail.Root bind:value={section} label="Sections">
	 * 			<Rail.Header><Sidebar.Toggle /></Rail.Header>
	 * 			<Rail.Item value="inbox" label="Inbox">I</Rail.Item>
	 * 			<Rail.Item value="projects" label="Projects">P</Rail.Item>
	 * 		</Rail.Root>
	 * 		<Sidebar.Root bind:open={sidebarOpen} label="Navigation">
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
		/** The layout parts: `Rail.Root`, `Sidebar.Root` and `Shell.Main`. */
		children?: Snippet;
	};
</script>

<script lang="ts">
	import { setContext, untrack } from 'svelte';

	import { LAYOUT, type LayoutContext, type LayoutRegion } from '#lib/primitives/layout/context';

	let { class: className, children, ...rest }: ShellRootProps = $props();

	let section = $state<string | undefined>();
	let sidebarOpen = $state(true);
	let regions = $state.raw<Partial<Record<LayoutRegion, () => string>>>({});

	function register(region: LayoutRegion, id: () => string): () => void {
		untrack(() => (regions = { ...regions, [region]: id }));

		return function unregister() {
			const kept = Object.entries(regions).filter(([name]) => name !== region);
			regions = Object.fromEntries(kept);
		};
	}

	setContext<LayoutContext>(LAYOUT, {
		get section() {
			return section;
		},
		set section(next) {
			section = next;
		},
		get sidebarOpen() {
			return sidebarOpen;
		},
		set sidebarOpen(next) {
			sidebarOpen = next;
		},
		get hasRail() {
			return regions.rail !== undefined;
		},
		get controlsId() {
			const region = regions.sidebar ?? regions.rail;
			return region?.();
		},
		register
	});
</script>

<div class={['layout', className]} {...rest}>
	{@render children?.()}
	<button
		type="button"
		class="scrim"
		tabindex="-1"
		aria-hidden="true"
		onclick={() => (sidebarOpen = false)}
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
			.layout:has(:global(.sidebar[data-state='open'])) .scrim {
				display: block;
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
