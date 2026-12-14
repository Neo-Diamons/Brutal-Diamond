<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { HTMLButtonAttributes } from 'svelte/elements';

	/** Visual style of a menu item. */
	export type MenuItemVariant = 'default' | 'destructive';

	/**
	 * Props of `Menu.Item`, one action of the menu. Also accepts any `<button>` attribute.
	 *
	 * @example
	 * ```svelte
	 * <script lang="ts">
	 * 	import { Menu } from 'brutal-diamond';
	 * <\/script>
	 *
	 * <Menu.Root>
	 * 	<Menu.Trigger>File</Menu.Trigger>
	 * 	<Menu.Content label="File">
	 * 		<Menu.Item onselect={() => console.log('open')}>Open</Menu.Item>
	 * 		<Menu.Item disabled>Export</Menu.Item>
	 * 		<Menu.Item variant="destructive" onselect={() => console.log('delete')}>Delete</Menu.Item>
	 * 	</Menu.Content>
	 * </Menu.Root>
	 * ```
	 */
	export type MenuItemProps = Omit<
		HTMLButtonAttributes,
		'children' | 'type' | 'role' | 'tabindex' | 'aria-disabled'
	> & {
		/** Visual style. Defaults to `'default'`. */
		variant?: MenuItemVariant;
		/** Prevents choosing this item. Defaults to `false`. */
		disabled?: boolean;
		/** Called when the item is chosen, before the menu closes. Call `preventDefault` to keep it open. */
		onselect?: (event: MouseEvent) => void;
		/** Content of the item. */
		children?: Snippet;
	};
</script>

<script lang="ts">
	import { getMenu } from './context';

	let {
		variant = 'default',
		disabled = false,
		class: className,
		children,
		onclick,
		onselect,
		onpointermove,
		...rest
	}: MenuItemProps = $props();

	const menu = getMenu('Menu.Item');

	function handleClick(event: MouseEvent & { currentTarget: HTMLButtonElement }): void {
		if (disabled) return;

		onclick?.(event);
		if (event.defaultPrevented) return;

		onselect?.(event);
		if (event.defaultPrevented) return;

		menu.hide();
	}

	function handlePointermove(event: PointerEvent & { currentTarget: HTMLButtonElement }): void {
		onpointermove?.(event);
		if (disabled) return;

		const item = event.currentTarget;
		if (document.activeElement !== item) item.focus();
	}
</script>

<button
	{...rest}
	type="button"
	role="menuitem"
	tabindex="-1"
	class={['item', variant, className]}
	aria-disabled={disabled || undefined}
	onclick={handleClick}
	onpointermove={handlePointermove}
>
	{@render children?.()}
</button>

<style>
	@layer bd.components {
		.item {
			appearance: none;
			display: flex;
			align-items: center;
			gap: var(--gap-xs);
			width: 100%;
			margin: 0;
			padding: var(--padding-control);
			block-size: calc(1lh + 2 * var(--padding-action-block) + var(--border-width-thin));
			text-align: start;
			font: var(--font-field);
			color: var(--menu-item-fg);
			background-color: var(--menu-bg);
			border: 0;
			border-block-end: var(--border-width-thin) solid transparent;
			border-radius: 0;
			outline: var(--outline-hidden);
			outline-offset: var(--outline-inset-offset);
			cursor: pointer;
			transition:
				background-color var(--duration-press) ease,
				color var(--duration-press) ease,
				box-shadow var(--duration-press) ease;
		}

		.item:not(:last-child) {
			border-block-end-color: var(--color-line);
		}

		.item:focus {
			background-color: var(--menu-item-active-bg);
			color: var(--menu-item-active-fg);
			box-shadow: var(--menu-item-active-shadow);
			outline-color: var(--menu-item-active-outline-color);
		}

		.item:active:not([aria-disabled='true']) {
			box-shadow: var(--menu-item-pressed-shadow);
		}

		.item.destructive {
			color: var(--menu-item-destructive-fg);
		}

		.item.destructive:focus {
			background-color: var(--bg-destructive);
			color: var(--color-on-accent);
		}

		.item[aria-disabled='true'] {
			background-color: var(--bg-disabled);
			color: var(--color-disabled);
			cursor: not-allowed;
		}
	}
</style>
