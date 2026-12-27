<script lang="ts" module>
	import type { MenuItemProps } from './MenuItem.svelte';

	/**
	 * Props of `Menu.CheckboxItem`, an item that switches an option on or off. Takes the props of
	 * `Menu.Item` (`disabled`, `shortcut`, `variant`, `onselect`) and any `<button>` attribute. The menu closes when it is chosen; call `preventDefault` in `onselect`
	 * to keep it open.
	 *
	 * @example
	 * ```svelte
	 * <script lang="ts">
	 * 	import { Menu } from 'brutal-diamond';
	 *
	 * 	let showGrid = $state(true);
	 * 	let showRulers = $state(false);
	 * <\/script>
	 *
	 * <Menu.Root>
	 * 	<Menu.Trigger>View</Menu.Trigger>
	 * 	<Menu.Content label="View">
	 * 		<Menu.CheckboxItem bind:checked={showGrid}>Grid</Menu.CheckboxItem>
	 * 		<Menu.CheckboxItem bind:checked={showRulers} shortcut="⌘R">Rulers</Menu.CheckboxItem>
	 * 	</Menu.Content>
	 * </Menu.Root>
	 * ```
	 */
	export type MenuCheckboxItemProps = MenuItemProps & {
		/** Whether the option is on. Bindable. Defaults to `false`. */
		checked?: boolean;
	};
</script>

<script lang="ts">
	import MenuItemBase from './internal/MenuItemBase.svelte';

	let { checked = $bindable(), children, ...rest }: MenuCheckboxItemProps = $props();
</script>

<MenuItemBase
	{...rest}
	role="menuitemcheckbox"
	indicator="check"
	checked={checked ?? false}
	onactivate={() => (checked = !checked)}
>
	{@render children?.()}
</MenuItemBase>
