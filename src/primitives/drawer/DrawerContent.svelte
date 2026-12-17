<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	/**
	 * Props of `Drawer.Content`, the panel revealed when the drawer is open. Also accepts any
	 * `<div>` attribute.
	 *
	 * @example
	 * ```svelte
	 * <script lang="ts">
	 * 	import { Drawer, P } from 'brutal-diamond';
	 * <\/script>
	 *
	 * <Drawer.Root open>
	 * 	<Drawer.Trigger>Filters</Drawer.Trigger>
	 * 	<Drawer.Content>
	 * 		<P>Only show failed steps.</P>
	 * 	</Drawer.Content>
	 * </Drawer.Root>
	 * ```
	 */
	export type DrawerContentProps = Omit<HTMLAttributes<HTMLDivElement>, 'id'> & {
		/** Content of the panel. */
		children?: Snippet;
	};
</script>

<script lang="ts">
	import { getDrawerContext } from './context';

	let { class: className, ontransitionend, children, ...rest }: DrawerContentProps = $props();

	const drawer = getDrawerContext();

	let panel: HTMLDivElement | undefined = $state();
	let firstRun = true;

	$effect(() => {
		void drawer.open;
		if (firstRun) {
			firstRun = false;
			return;
		}

		drawer.settled = false;
		const duration = parseFloat(getComputedStyle(panel!).transitionDuration);
		if (!duration) drawer.settled = true;
	});

	function handleTransitionEnd(event: TransitionEvent & { currentTarget: HTMLDivElement }) {
		ontransitionend?.(event);
		if (event.target === event.currentTarget) drawer.settled = true;
	}
</script>

<div
	role="region"
	aria-labelledby={`${drawer.id}-trigger`}
	aria-hidden={!drawer.open}
	inert={!drawer.open}
	{...rest}
	id={`${drawer.id}-content`}
	class={['content', className]}
	data-open={drawer.open}
	data-closed={!drawer.open && drawer.settled}
	bind:this={panel}
	ontransitionend={handleTransitionEnd}
>
	<div class="scroll" data-settled={drawer.settled}>
		<div class="inner">{@render children?.()}</div>
	</div>
</div>

<style>
	@layer bd.components {
		.content {
			display: grid;
			min-block-size: 0;
			min-inline-size: 0;
			z-index: 1;
			position: relative;
			overflow: clip;
			visibility: hidden;
			background-color: var(--bg-main);
			color: var(--color-on-surface);
			border: var(--drawer-border);
			box-shadow:
				var(--drawer-shadow),
				calc(var(--bd-fill-x) * var(--shadow-offset)) calc(var(--bd-fill-y) * var(--shadow-offset))
					0 var(--shadow-color);
			transition:
				grid-template-columns var(--drawer-duration) ease,
				grid-template-rows var(--drawer-duration) ease,
				visibility var(--drawer-duration) allow-discrete;
		}

		:global(.drawer:is([data-side='start'], [data-side='end'])) .content {
			grid-template-columns: 0fr;
			border-inline: none;
		}

		:global(.drawer:is([data-side='top'], [data-side='bottom'])) .content {
			grid-template-rows: 0fr;
			border-block: none;
		}

		.content[data-open='true'] {
			visibility: visible;
		}

		:global(.drawer:is([data-side='start'], [data-side='end'])) .content[data-open='true'] {
			grid-template-columns: 1fr;
		}

		:global(.drawer:is([data-side='top'], [data-side='bottom'])) .content[data-open='true'] {
			grid-template-rows: 1fr;
		}

		.content[data-closed='true'],
		:global(.drawer:has(> .trigger:disabled)) .content {
			box-shadow: var(--shadow-none);
		}

		:global(.drawer[data-side='start']:dir(ltr)) .content,
		:global(.drawer[data-side='end']:dir(rtl)) .content {
			clip-path: polygon(
				-1em -1em,
				100% -1em,
				100% 100%,
				calc(100% + 1em) 100%,
				calc(100% + 1em) calc(100% + 1em),
				-1em calc(100% + 1em)
			);
		}

		:global(.drawer[data-side='top']) .content {
			clip-path: polygon(
				-1em -1em,
				calc(100% + 1em) -1em,
				calc(100% + 1em) calc(100% + 1em),
				100% calc(100% + 1em),
				100% 100%,
				-1em 100%
			);
		}

		.content::before {
			content: '';
			position: absolute;
			pointer-events: none;
		}

		:global(.drawer:is([data-side='start'], [data-side='end'])) .content::before {
			inset-block: 0;
		}

		:global(.drawer:is([data-side='top'], [data-side='bottom'])) .content::before {
			inset-inline: 0;
		}

		:global(.drawer[data-side='end']) .content::before {
			inset-inline-start: 0;
			border-inline-start: var(--drawer-border);
		}

		:global(.drawer[data-side='start']) .content::before {
			inset-inline-end: 0;
			border-inline-end: var(--drawer-border);
		}

		:global(.drawer[data-side='top']) .content::before {
			inset-block-end: 0;
			border-block-end: var(--drawer-border);
		}

		:global(.drawer[data-side='bottom']) .content::before {
			inset-block-start: 0;
			border-block-start: var(--drawer-border);
		}

		.scroll {
			min-block-size: 0;
			min-inline-size: 0;
			overflow: hidden;
		}

		:global(.drawer:is([data-side='start'], [data-side='end'])) .scroll {
			display: grid;
		}

		:global(.drawer:is([data-side='start'], [data-side='end'])) .inner {
			align-self: safe center;
		}

		.scroll[data-settled='true'] {
			overflow-y: auto;
		}

		.inner {
			box-sizing: border-box;
			inline-size: max-content;
			min-inline-size: 100%;
			max-inline-size: var(--drawer-width);
			padding: var(--padding-item);
		}
	}
</style>
