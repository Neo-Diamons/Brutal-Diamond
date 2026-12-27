<script lang="ts" module>
	import type { MenuItemProps } from './MenuItem.svelte';

	/**
	 * Props of `Menu.RadioItem`, one choice of a `Menu.RadioGroup`. Takes the props of `Menu.Item`
	 * (`disabled`, `shortcut`, `variant`, `onselect`) and any `<button>` attribute. The menu closes when it is chosen; call `preventDefault` in `onselect` to keep it
	 * open.
	 *
	 * @example
	 * ```svelte
	 * <script lang="ts">
	 * 	import { Menu } from 'brutal-diamond';
	 *
	 * 	let sort = $state<'name' | 'date'>('name');
	 * <\/script>
	 *
	 * <Menu.Root>
	 * 	<Menu.Trigger>Sort</Menu.Trigger>
	 * 	<Menu.Content label="Sort">
	 * 		<Menu.RadioGroup label="Sort by" bind:value={sort}>
	 * 			<Menu.RadioItem value="name">Name</Menu.RadioItem>
	 * 			<Menu.RadioItem value="date">Date</Menu.RadioItem>
	 * 		</Menu.RadioGroup>
	 * 	</Menu.Content>
	 * </Menu.Root>
	 * ```
	 */
	export type MenuRadioItemProps = MenuItemProps & {
		/** Value the group takes when this item is chosen. */
		value: string;
	};
</script>

<script lang="ts">
	import { getContext } from 'svelte';
	import MenuItemBase from './internal/MenuItemBase.svelte';
	import { MENU_RADIO, type MenuRadioContext } from './context';

	let { value, children, ...rest }: MenuRadioItemProps = $props();

	const group = getContext<MenuRadioContext | undefined>(MENU_RADIO);
	if (!group) throw new Error('Menu.RadioItem must be used inside Menu.RadioGroup');
</script>

<MenuItemBase
	{...rest}
	role="menuitemradio"
	indicator="radio"
	checked={group.value === value}
	onactivate={() => group.choose(value)}
>
	{@render children?.()}
</MenuItemBase>
