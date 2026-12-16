<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { MenuPlacement } from './context';

	/**
	 * Props of `Menu.Root`, which holds the state shared by a `Menu.Trigger` and its `Menu.Content`.
	 * It renders no element of its own.
	 *
	 * @example
	 * ```svelte
	 * <script lang="ts">
	 * 	import { Menu } from 'brutal-diamond';
	 *
	 * 	let open = $state(false);
	 * <\/script>
	 *
	 * <Menu.Root bind:open placement="bottom-end">
	 * 	<Menu.Trigger variant="outline">Actions</Menu.Trigger>
	 * 	<Menu.Content label="Actions">
	 * 		<Menu.Item onselect={() => console.log('edit')}>Edit</Menu.Item>
	 * 		<Menu.Item onselect={() => console.log('copy')}>Duplicate</Menu.Item>
	 * 		<Menu.Item variant="destructive" onselect={() => console.log('delete')}>Delete</Menu.Item>
	 * 	</Menu.Content>
	 * </Menu.Root>
	 * ```
	 */
	export type MenuRootProps = {
		/** Whether the menu is shown. Bindable. Defaults to `false`. */
		open?: boolean;
		/** Side and alignment of the menu relative to its trigger. Defaults to `'bottom-start'`. */
		placement?: MenuPlacement;
		/** A `Menu.Trigger` and a `Menu.Content`. */
		children?: Snippet;
	};
</script>

<script lang="ts">
	import { setContext } from 'svelte';
	import { MENU, type MenuContext, type MenuEntry, type PointerArea } from './context';

	let { open = $bindable(false), placement = 'bottom-start', children }: MenuRootProps = $props();

	const uid = $props.id();
	const triggerId = `bd-menu-trigger-${uid}`;
	const menuId = `bd-menu-${uid}`;
	const anchorName = `--bd-menu-${uid}`;
	let entry: MenuEntry = 'pointer';
	let grace: PointerArea | undefined;

	setContext<MenuContext>(MENU, {
		get open() {
			return open;
		},
		set open(next) {
			open = next;
		},
		get placement() {
			return placement;
		},
		triggerId,
		menuId,
		anchorName,
		expect(requested) {
			entry = requested;
		},
		show(requested) {
			entry = requested;
			open = true;
		},
		hide() {
			open = false;
			document.getElementById(triggerId)?.focus();
		},
		takeEntry() {
			const taken = entry;
			entry = 'pointer';
			return taken;
		},
		parent: undefined,
		rtl: false,
		dismiss() {
			open = false;
			document.getElementById(triggerId)?.focus();
		},
		setGrace(area) {
			grace = area;
		},
		isGraced(x, y) {
			return grace?.(x, y) ?? false;
		}
	});
</script>

{@render children?.()}
