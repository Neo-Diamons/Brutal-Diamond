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
	 * 		<Menu.Item shortcut="⌘O" onselect={() => console.log('open')}>Open</Menu.Item>
	 * 		<Menu.Item disabled>Export</Menu.Item>
	 * 		<Menu.Item variant="destructive" onselect={() => console.log('delete')}>Delete</Menu.Item>
	 * 	</Menu.Content>
	 * </Menu.Root>
	 * ```
	 */
	export type MenuItemProps = Omit<
		HTMLButtonAttributes,
		'children' | 'type' | 'role' | 'tabindex' | 'aria-disabled' | 'aria-checked' | 'onselect'
	> & {
		/** Visual style. Defaults to `'default'`. */
		variant?: MenuItemVariant;
		/** Prevents choosing this item. Defaults to `false`. */
		disabled?: boolean;
		/** Keyboard shortcut shown after the content, for example `⌘E` (drawn as `⌘ + E`) or `Ctrl+S`. Pair it with `aria-keyshortcuts`. */
		shortcut?: string;
		/** Called when the item is chosen, before the menu closes. Call `preventDefault` to keep it open. */
		onselect?: (event: MouseEvent) => void;
		/** Content of the item. */
		children?: Snippet;
	};
</script>

<script lang="ts">
	import MenuItemBase from './internal/MenuItemBase.svelte';

	let { children, ...rest }: MenuItemProps = $props();
</script>

<MenuItemBase {...rest}>{@render children?.()}</MenuItemBase>
