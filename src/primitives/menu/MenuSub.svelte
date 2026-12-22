<script lang="ts" module>
	import type { Snippet } from 'svelte';

	/**
	 * Props of `Menu.Sub`, which holds the state shared by a `Menu.SubTrigger` and its
	 * `Menu.SubContent`. It renders no element of its own and goes inside a `Menu.Content`. It has
	 * no `disabled` prop: set `disabled` on its `Menu.SubTrigger` to prevent opening the sub-menu.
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
	 * 		<Menu.Item>New</Menu.Item>
	 * 		<Menu.Sub>
	 * 			<Menu.SubTrigger>Export</Menu.SubTrigger>
	 * 			<Menu.SubContent label="Export">
	 * 				<Menu.Item>PDF</Menu.Item>
	 * 				<Menu.Item>PNG</Menu.Item>
	 * 			</Menu.SubContent>
	 * 		</Menu.Sub>
	 * 	</Menu.Content>
	 * </Menu.Root>
	 * ```
	 */
	export type MenuSubProps = {
		/** Whether the sub-menu is shown. Bindable. Defaults to `false`. */
		open?: boolean;
		/** A `Menu.SubTrigger` and a `Menu.SubContent`. */
		children?: Snippet;
	};
</script>

<script lang="ts">
	import { setContext } from 'svelte';
	import { MENU, getMenu, type MenuContext, type MenuEntry, type PointerArea } from './context';

	let { open = $bindable(false), children }: MenuSubProps = $props();

	const parent = getMenu('Menu.Sub');
	const uid = $props.id();
	const triggerId = `bd-menu-trigger-${uid}`;
	const menuId = `bd-menu-${uid}`;
	const anchorName = `--bd-menu-${uid}`;
	let entry: MenuEntry = 'pointer';
	let grace: PointerArea | undefined;
	let rtl = $state(false);

	setContext<MenuContext>(MENU, {
		get open() {
			return open;
		},
		set open(next) {
			open = next;
		},
		get placement() {
			return rtl ? 'left-start' : 'right-start';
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
		parent,
		get rtl() {
			return rtl;
		},
		set rtl(next) {
			rtl = next;
		},
		dismiss() {
			parent.dismiss();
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
