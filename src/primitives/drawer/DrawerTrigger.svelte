<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { HTMLButtonAttributes } from 'svelte/elements';

	import type { ButtonVariant } from '#lib/primitives/button/Button.svelte';

	/**
	 * Props of `Drawer.Trigger`, the tab that opens and closes the drawer. Also accepts any
	 * `<button>` attribute.
	 *
	 * @example
	 * ```svelte
	 * <script lang="ts">
	 * 	import { Drawer } from 'brutal-diamond';
	 * <\/script>
	 *
	 * <Drawer.Root>
	 * 	<Drawer.Trigger>Filters</Drawer.Trigger>
	 * 	<Drawer.Content>Only show failed steps.</Drawer.Content>
	 * </Drawer.Root>
	 *
	 * <Drawer.Root orientation="left">
	 * 	<Drawer.Trigger variant="primary" aria-label="Settings" chevron={false}>
	 * 		<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16" stroke="currentColor" /></svg>
	 * 	</Drawer.Trigger>
	 * 	<Drawer.Content>Preferences.</Drawer.Content>
	 * </Drawer.Root>
	 * ```
	 */
	export type DrawerTriggerProps = Omit<HTMLButtonAttributes, 'type' | 'id' | 'aria-controls'> & {
		/** Visual style, as for `Button`. Defaults to `'outline'`. */
		variant?: ButtonVariant;
		/** Turns an icon with the label on left and right drawers instead of keeping it upright. Defaults to `false`. */
		rotateIcon?: boolean;
		/** Shows the chevron that points where the drawer moves. Defaults to `true`. */
		chevron?: boolean;
		/** Label of the tab, always visible. Text, or rich content such as an icon. */
		children?: Snippet;
	};
</script>

<script lang="ts">
	import { getDrawerContext } from './context';

	let {
		variant = 'outline',
		rotateIcon = false,
		chevron = true,
		class: className,
		onclick,
		children,
		...rest
	}: DrawerTriggerProps = $props();

	const drawer = getDrawerContext();

	function handleClick(event: MouseEvent & { currentTarget: HTMLButtonElement }) {
		onclick?.(event);
		if (!event.defaultPrevented) drawer.toggle();
	}
</script>

<button
	{...rest}
	type="button"
	id={`${drawer.id}-trigger`}
	class={['trigger', variant, { 'rotate-icon': rotateIcon }, className]}
	aria-expanded={drawer.open}
	aria-controls={`${drawer.id}-content`}
	disabled={drawer.disabled || rest.disabled}
	data-closed={!drawer.open && drawer.settled}
	onclick={handleClick}
>
	<span class="title">{@render children?.()}</span>
	{#if chevron}<span class="chevron" aria-hidden="true"></span>{/if}
</button>

<style>
	@layer bd.components {
		.trigger {
			z-index: 0;
			position: relative;
			flex: none;
			display: flex;
			align-items: center;
			justify-content: center;
			gap: var(--gap-sm);
			padding: var(--padding-action);
			font: var(--font-action);
			text-transform: var(--text-transform);
			border: var(--drawer-border);
			border-radius: 0;
			box-shadow:
				var(--drawer-shadow),
				calc(var(--bd-fill-x) * var(--shadow-offset)) calc(var(--bd-fill-y) * var(--shadow-offset))
					0 var(--shadow-color);
			cursor: pointer;
			transition:
				background-color var(--duration-state) ease,
				filter var(--duration-press) ease,
				border-color var(--duration-state) ease;
		}

		:global(.drawer:is([data-side='start'], [data-side='end'])) .trigger {
			flex-direction: column;
		}

		:global(.drawer[data-side='start']) .trigger {
			border-inline-start: none;
			border-start-end-radius: var(--drawer-radius, var(--radius));
			border-end-end-radius: var(--drawer-radius, var(--radius));
		}

		:global(.drawer[data-side='end']) .trigger {
			border-inline-end: none;
			border-start-start-radius: var(--drawer-radius, var(--radius));
			border-end-start-radius: var(--drawer-radius, var(--radius));
		}

		:global(.drawer[data-side='top']) .trigger {
			border-block-start: none;
			border-end-start-radius: var(--drawer-radius, var(--radius));
			border-end-end-radius: var(--drawer-radius, var(--radius));
		}

		:global(.drawer[data-side='bottom']) .trigger {
			border-block-end: none;
			border-start-start-radius: var(--drawer-radius, var(--radius));
			border-start-end-radius: var(--drawer-radius, var(--radius));
		}

		.outline {
			background-color: var(--drawer-trigger-bg);
			color: var(--color-on-surface);
		}

		.primary {
			background-color: var(--button-primary-bg);
			color: var(--button-primary-fg);
		}

		.secondary {
			background-color: var(--button-secondary-bg);
			color: var(--button-secondary-fg);
		}

		.destructive {
			background-color: var(--button-destructive-bg, var(--bg-destructive));
			color: var(--color-on-destructive, var(--color-on-accent));
		}

		.title > :global(svg) {
			flex-shrink: 0;
			inline-size: var(--button-icon-size);
			block-size: var(--button-icon-size);
		}

		:global(.drawer[data-side='end']:dir(ltr)) .title :global(svg),
		:global(.drawer[data-side='start']:dir(rtl)) .title :global(svg) {
			transform: rotate(180deg);
		}

		:global(.drawer:is([data-side='start'], [data-side='end'])) .rotate-icon .title :global(svg) {
			transform: rotate(90deg);
		}

		.trigger:focus-visible {
			outline: var(--outline-focus);
			outline-offset: var(--outline-inset-offset);
		}

		.trigger:not(:disabled) {
			&:active :is(.title, .chevron) {
				translate: var(--offset-press-sm) var(--offset-press-sm);
			}

			&.outline:hover {
				background-color: var(--drawer-hover-bg);
			}
			&.outline:active {
				background-color: var(--drawer-pressed-bg);
			}

			&:is(.primary, .secondary, .destructive):hover {
				filter: var(--button-hover-filter);
			}
			&:is(.primary, .secondary, .destructive):active {
				filter: var(--button-pressed-filter);
			}
			&.secondary:hover {
				background-color: var(--button-secondary-hover-bg);
			}
		}

		.trigger:disabled {
			opacity: var(--disabled-opacity, 1);
			background-color: var(--bg-disabled);
			color: var(--color-disabled);
			border-color: var(--color-border-disabled);
			box-shadow: var(--shadow-none);
			cursor: not-allowed;
		}

		.title {
			transition: translate var(--duration-press) ease;
			display: flex;
			align-items: center;
			gap: var(--gap-xs);
		}

		:global(.drawer:is([data-side='start'], [data-side='end'])) .title {
			writing-mode: vertical-rl;
		}

		:global(.drawer[data-side='end']:dir(ltr)) .title,
		:global(.drawer[data-side='start']:dir(rtl)) .title {
			transform: rotate(180deg);
		}

		.chevron {
			--bd-flip: 1;
			--bd-shift: calc(var(--drawer-chevron-size) * 0.35);
			inline-size: var(--drawer-chevron-size);
			block-size: var(--drawer-chevron-size);
			/* stylelint-disable-next-line property-disallowed-list -- rotated corner, mirrored through --bd-flip in rtl */
			border-right: var(--border-md);
			/* stylelint-disable-next-line property-disallowed-list -- rotated corner, mirrored through --bd-flip in rtl */
			border-bottom: var(--border-md);
			border-color: var(--drawer-chevron-color, currentColor);
			transform: translate(calc(var(--bd-flip) * var(--bd-shift) * -1), 0)
				rotate(calc(var(--bd-flip) * -45deg));
			transition:
				transform var(--duration-state) var(--ease-pop),
				translate var(--duration-press) ease;
		}

		:global(.drawer:dir(rtl)) .chevron {
			--bd-flip: -1;
		}

		:global(.drawer[data-side='start']) .trigger[aria-expanded='true'] .chevron,
		:global(.drawer[data-side='end']) .trigger[aria-expanded='false'] .chevron {
			transform: translate(calc(var(--bd-flip) * var(--bd-shift)), 0)
				rotate(calc(var(--bd-flip) * 135deg));
		}

		:global(.drawer[data-side='top']) .trigger[aria-expanded='false'] .chevron,
		:global(.drawer[data-side='bottom']) .trigger[aria-expanded='true'] .chevron {
			transform: translate(0, calc(var(--bd-shift) * -1)) rotate(45deg);
		}

		:global(.drawer[data-side='top']) .trigger[aria-expanded='true'] .chevron,
		:global(.drawer[data-side='bottom']) .trigger[aria-expanded='false'] .chevron {
			transform: translate(0, var(--bd-shift)) rotate(-135deg);
		}
	}
</style>
