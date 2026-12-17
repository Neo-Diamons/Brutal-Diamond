<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	/** Edge of the viewport a drawer is attached to; `left` and `right` swap in right-to-left text. */
	export type DrawerOrientation = 'left' | 'right' | 'top' | 'bottom';

	/**
	 * Props of `Drawer.Root`, the container docked to a viewport edge that holds the trigger and the
	 * content. Also accepts any `<div>` attribute. It is centred on its edge; set
	 * `--drawer-inset-start` and `--drawer-inset-end` (a length, or `auto`) to place it elsewhere,
	 * for example `style="--drawer-inset-start: 2rem; --drawer-inset-end: auto"`.
	 *
	 * @example
	 * ```svelte
	 * <script lang="ts">
	 * 	import { Drawer, P } from 'brutal-diamond';
	 *
	 * 	let open = $state(false);
	 * <\/script>
	 *
	 * <Drawer.Root orientation="bottom" bind:open>
	 * 	<Drawer.Trigger>Filters</Drawer.Trigger>
	 * 	<Drawer.Content>
	 * 		<P>Only show failed steps.</P>
	 * 	</Drawer.Content>
	 * </Drawer.Root>
	 * ```
	 */
	export type DrawerRootProps = HTMLAttributes<HTMLDivElement> & {
		/** Whether the drawer is expanded. Bindable. Defaults to `false`. */
		open?: boolean;
		/** Edge the drawer is attached to. Defaults to `'right'`. */
		orientation?: DrawerOrientation;
		/** Prevents the trigger from opening or closing the drawer. Defaults to `false`. */
		disabled?: boolean;
		/** The `Drawer.Trigger` and the `Drawer.Content`. */
		children?: Snippet;
	};
</script>

<script lang="ts">
	import { setDrawerContext } from './context';

	let {
		open = $bindable(false),
		orientation = 'right',
		disabled = false,
		class: className,
		onkeydown,
		children,
		...rest
	}: DrawerRootProps = $props();

	const edges: Record<DrawerOrientation, string> = {
		left: 'start',
		right: 'end',
		top: 'top',
		bottom: 'bottom'
	};

	const id = $props.id();
	let settled = $state(true);

	setDrawerContext({
		id,
		get open() {
			return open;
		},
		get settled() {
			return settled;
		},
		set settled(value: boolean) {
			settled = value;
		},
		get disabled() {
			return disabled;
		},
		toggle() {
			if (disabled) return;
			open = !open;
		}
	});

	function handleKeydown(event: KeyboardEvent & { currentTarget: HTMLDivElement }) {
		onkeydown?.(event as never);

		const shouldClose = event.key === 'Escape' && open && !disabled && !event.defaultPrevented;
		if (shouldClose) open = false;
	}
</script>

<div
	{...rest}
	class={['drawer', className]}
	data-side={edges[orientation]}
	data-closed={!open && settled}
	onkeydown={handleKeydown}
>
	{@render children?.()}
</div>

<style>
	@layer bd.components {
		.drawer {
			position: fixed;
			z-index: var(--drawer-z-index);
			display: flex;
			align-items: stretch;
			--bd-fill-x: 0;
			--bd-fill-y: 0;
			pointer-events: none;
		}

		.drawer[data-side='start']:dir(ltr),
		.drawer[data-side='end']:dir(rtl) {
			--bd-fill-x: -1;
			--bd-fill-y: 1;
		}

		.drawer[data-side='top'] {
			--bd-fill-x: 1;
			--bd-fill-y: -1;
		}

		.drawer > :global(*) {
			pointer-events: auto;
		}

		.drawer:is([data-side='start'], [data-side='end']) {
			inset-block: var(--drawer-inset-start) var(--drawer-inset-end);
			margin-block: auto;
			block-size: fit-content;
			max-block-size: 100%;
		}

		.drawer[data-side='start'] {
			inset-inline-start: 0;
			flex-direction: row-reverse;
		}

		.drawer[data-side='end'] {
			inset-inline-end: 0;
			flex-direction: row;
		}

		.drawer:is([data-side='top'], [data-side='bottom']) {
			inset-inline: var(--drawer-inset-start) var(--drawer-inset-end);
			margin-inline: auto;
			inline-size: max-content;
			max-inline-size: 100%;
			max-block-size: 100%;
		}

		.drawer[data-side='top'] {
			inset-block-start: 0;
			flex-direction: column-reverse;
		}

		.drawer[data-side='bottom'] {
			inset-block-end: 0;
			flex-direction: column;
		}
	}
</style>
