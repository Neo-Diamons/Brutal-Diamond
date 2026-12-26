<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	/**
	 * Props of `Rail.Root`, a narrow `<nav>` strip of icon entries. Its value picks the
	 * `Sidebar.Section` on display. Also accepts
	 * any `<nav>` attribute.
	 *
	 * @example
	 * ```svelte
	 * <script lang="ts">
	 * 	import { Rail, Shell } from 'brutal-diamond';
	 *
	 * 	let section = $state('inbox');
	 * <\/script>
	 *
	 * <Shell.Root>
	 * 	<Rail.Root bind:value={section} label="Sections">
	 * 		<Rail.Item value="inbox" label="Inbox">I</Rail.Item>
	 * 		<Rail.Item href="/help" label="Help">?</Rail.Item>
	 * 	</Rail.Root>
	 * </Shell.Root>
	 * ```
	 */
	export type RailRootProps = Omit<HTMLAttributes<HTMLElement>, 'aria-label'> & {
		/** Accessible name of the rail landmark. */
		label: string;
		/** Value of the active item, which is the sidebar section on display. Bindable. */
		value?: string;
		/** The `Rail.Item`s and `Rail.Group`s, then an optional `Rail.Footer`. */
		children?: Snippet;
	};
</script>

<script lang="ts">
	import { getLayout } from '#lib/primitives/layout/context';

	let {
		label,
		value = $bindable(),
		id,
		class: className,
		children,
		...rest
	}: RailRootProps = $props();

	const layout = getLayout('Rail.Root');
	const generated = $props.id();
	const railId = $derived(id ?? `bd-layout-rail-${generated}`);

	const unregister = layout.register('rail', () => railId);
	$effect(() => unregister);

	layout.section = value;

	$effect.pre(() => {
		layout.section = value;
	});

	$effect(() => {
		value = layout.section;
	});
</script>

<nav
	{...rest}
	id={railId}
	class={['rail', { sheeted: layout.sheet }, className]}
	aria-label={label}
>
	<ul class="items" role="list">
		{@render children?.()}
	</ul>
</nav>

<style>
	@layer bd.components {
		.rail {
			grid-column: 1;
			position: relative;
			z-index: 2;
			box-sizing: border-box;
			inline-size: var(--width-rail);
			height: 100%;
			overflow-y: auto;
			display: flex;
			flex-direction: column;
			padding: var(--layout-padding) var(--layout-rail-padding-inline);
			background: var(--layout-rail-bg);
			border-inline-end: var(--layout-border);
			box-shadow: var(--layout-shadow);
		}

		.rail:dir(rtl) {
			box-shadow: var(--layout-shadow-rtl);
		}

		.rail.sheeted {
			display: none;
		}

		.rail:focus-visible {
			outline: var(--outline-hidden);
			box-shadow: var(--shadow-focus);
		}

		.rail:focus-visible:dir(rtl) {
			box-shadow: var(--layout-focus-shadow-rtl);
		}

		.items {
			flex: 1;
			display: flex;
			flex-direction: column;
			align-items: center;
			gap: var(--layout-gap);
			margin: 0;
			padding: 0;
			list-style: none;
		}
	}
</style>
