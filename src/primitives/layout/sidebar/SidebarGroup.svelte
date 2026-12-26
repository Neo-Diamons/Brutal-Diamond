<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	/**
	 * Props of `Sidebar.Group`, a titled sub-category whose items fold away when its title is
	 * pressed. Also accepts any `<div>` attribute.
	 *
	 * @example
	 * ```svelte
	 * <script lang="ts">
	 * 	import { List, Shell, Sidebar } from 'brutal-diamond';
	 *
	 * 	let open = $state(true);
	 * <\/script>
	 *
	 * <Shell.Root>
	 * 	<Sidebar.Root label="Navigation">
	 * 		<Sidebar.Content>
	 * 			<Sidebar.Group title="Labels" bind:open>
	 * 				<List.Root>
	 * 					<List.Item href="/work">Work</List.Item>
	 * 					<List.Item href="/home">Home</List.Item>
	 * 				</List.Root>
	 * 			</Sidebar.Group>
	 * 		</Sidebar.Content>
	 * 	</Sidebar.Root>
	 * </Shell.Root>
	 * ```
	 */
	export type SidebarGroupProps = Omit<HTMLAttributes<HTMLDivElement>, 'title'> & {
		/** Name of the sub-category, shown on the button that folds it. */
		title: string;
		/** Icon shown before the title. Hidden from assistive technology. */
		icon?: Snippet;
		/** Whether the items are shown. Bindable. Defaults to `true`. */
		open?: boolean;
		/** The items of the group. */
		children?: Snippet;
	};
</script>

<script lang="ts">
	let {
		title,
		icon,
		open = $bindable(true),
		class: className,
		children,
		...rest
	}: SidebarGroupProps = $props();

	const id = $props.id();
	const itemsId = `bd-sidebar-group-${id}`;
</script>

<div {...rest} class={['group', className]}>
	<button
		type="button"
		class="title"
		aria-expanded={open}
		aria-controls={itemsId}
		onclick={() => (open = !open)}
	>
		<span class="label">
			{#if icon}
				<span class="icon" aria-hidden="true">{@render icon()}</span>
			{/if}
			<span class="text">{title}</span>
		</span>
		<svg
			class="chevron"
			viewBox="0 0 24 24"
			aria-hidden="true"
			fill="none"
			stroke="currentColor"
			stroke-width="3"
		>
			<path d="m6 9 6 6 6-6" />
		</svg>
	</button>
	<div id={itemsId} class="items" hidden={!open}>
		{@render children?.()}
	</div>
</div>

<style>
	@layer bd.components {
		.group {
			display: flex;
			flex-direction: column;
			min-width: 0;
			gap: var(--gap-sm);
		}

		.title {
			display: flex;
			align-items: center;
			justify-content: space-between;
			gap: var(--gap-sm);
			padding: var(--layout-sidebar-title-padding);
			background: none;
			border: 0;
			color: var(--layout-sidebar-title-fg, var(--color-ink));
			font: var(--layout-sidebar-title-font, var(--font-label));
			letter-spacing: var(--layout-sidebar-title-tracking, var(--tracking-wide));
			text-transform: var(--text-transform);
			cursor: pointer;
		}

		.title:focus-visible {
			outline: var(--outline-focus);
			outline-offset: var(--outline-focus-offset);
		}

		.label {
			display: inline-flex;
			align-items: center;
			gap: var(--gap-sm);
			min-width: 0;
		}

		.icon {
			display: inline-flex;
			flex-shrink: 0;
		}

		.icon:empty {
			display: none;
		}

		.text {
			min-width: 0;
		}

		.chevron {
			flex-shrink: 0;
			width: var(--icon-size-sm);
			height: var(--icon-size-sm);
			transition: transform var(--duration-state) ease;
		}

		.title[aria-expanded='false'] .chevron {
			transform: rotate(-90deg);
		}

		.title[aria-expanded='false'] .chevron:dir(rtl) {
			transform: rotate(90deg);
		}

		.items {
			display: flex;
			flex-direction: column;
			min-width: 0;
			gap: var(--layout-gap);
		}

		.items[hidden] {
			display: none;
		}
	}
</style>
