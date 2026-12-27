<script lang="ts" module>
	import type { MenuItemProps } from './MenuItem.svelte';

	/**
	 * Props of `Menu.SubTrigger`, the item that opens a sub-menu on hover, click, Enter, Space or
	 * the arrow that points toward the sub-menu. Accepts the same props as `Menu.Item` but
	 * `shortcut` and `variant`, including `disabled`, which prevents the sub-menu from opening.
	 * `onselect` runs before the sub-menu opens.
	 *
	 * @example
	 * ```svelte
	 * <script lang="ts">
	 * 	import { Menu } from 'brutal-diamond';
	 * <\/script>
	 *
	 * <Menu.Root>
	 * 	<Menu.Trigger>Share</Menu.Trigger>
	 * 	<Menu.Content label="Share">
	 * 		<Menu.Sub>
	 * 			<Menu.SubTrigger>Send to</Menu.SubTrigger>
	 * 			<Menu.SubContent label="Send to">
	 * 				<Menu.Item>Mail</Menu.Item>
	 * 				<Menu.Item>Chat</Menu.Item>
	 * 			</Menu.SubContent>
	 * 		</Menu.Sub>
	 * 	</Menu.Content>
	 * </Menu.Root>
	 * ```
	 */
	export type MenuSubTriggerProps = Omit<MenuItemProps, 'shortcut' | 'variant'>;
</script>

<script lang="ts">
	import { getMenu } from './context';
	import { ownItems } from './items';
	import MenuItemBase from './internal/MenuItemBase.svelte';
	import { safeTriangle, type Point } from '#lib/utils/overlay/safe-triangle';

	let {
		style,
		children,
		onkeydown,
		onselect,
		onpointerenter,
		onblur,
		disabled = false,
		...rest
	}: MenuSubTriggerProps = $props();

	const menu = getMenu('Menu.SubTrigger');
	const parent = menu.parent;
	if (!parent) throw new Error('Menu.SubTrigger must be used inside Menu.Sub');

	const anchorStyle = $derived(`anchor-name: ${menu.anchorName};${style ? ` ${style}` : ''}`);
	let origin: Point = { x: 0, y: 0 };

	function readDirection(trigger: HTMLElement): void {
		menu.rtl = getComputedStyle(trigger).direction === 'rtl';
	}

	function focusFirstItem(): void {
		const panel = document.getElementById(menu.menuId);
		if (panel) ownItems(panel)[0]?.focus();
	}

	function handleSelect(event: MouseEvent): void {
		onselect?.(event);
		readDirection(event.currentTarget as HTMLElement);
		const isKeyboard = event.detail === 0;
		if (menu.open) {
			if (isKeyboard) focusFirstItem();
			return;
		}

		menu.show(isKeyboard ? 'first' : 'pointer');
	}

	function handlePointerenter(event: PointerEvent & { currentTarget: HTMLButtonElement }): void {
		onpointerenter?.(event);
		if (disabled || menu.open) return;

		readDirection(event.currentTarget);
		origin = { x: event.clientX, y: event.clientY };
		menu.show('pointer');
	}

	function handleKeydown(event: KeyboardEvent & { currentTarget: HTMLButtonElement }): void {
		onkeydown?.(event);
		if (event.defaultPrevented || disabled) return;

		readDirection(event.currentTarget);
		const openKey = menu.rtl ? 'ArrowLeft' : 'ArrowRight';
		if (event.key !== openKey) return;

		event.preventDefault();
		if (menu.open) focusFirstItem();
		else menu.show('first');
	}

	function handleBlur(event: FocusEvent & { currentTarget: HTMLButtonElement }): void {
		onblur?.(event);

		const panel = document.getElementById(menu.menuId);
		const next = event.relatedTarget as Node | null;
		const isGoingIntoSubMenu = next !== null && panel?.contains(next);
		if (!isGoingIntoSubMenu) menu.open = false;
	}

	$effect(() => {
		if (!menu.open) return;

		const trigger = document.getElementById(menu.triggerId);
		const panel = document.getElementById(menu.menuId);
		const parentPanel = trigger?.closest('[role="menu"]');
		if (!trigger || !panel || !parentPanel) return;

		parent.setGrace((x, y) => safeTriangle(origin, panel.getBoundingClientRect())(x, y));

		const track = (event: PointerEvent): void => {
			const target = event.target as Node;
			if (trigger.contains(target)) {
				origin = { x: event.clientX, y: event.clientY };
				return;
			}

			if (panel.contains(target)) return;
			if (parent.isGraced(event.clientX, event.clientY)) return;

			const isOverParentItem = parentPanel.contains(target);
			if (isOverParentItem) menu.open = false;
		};
		document.addEventListener('pointermove', track);

		return () => {
			document.removeEventListener('pointermove', track);
			parent.setGrace(undefined);
		};
	});
</script>

<MenuItemBase
	{...rest}
	{disabled}
	{@attach readDirection}
	id={menu.triggerId}
	style={anchorStyle}
	closes={false}
	aria-haspopup="menu"
	aria-expanded={menu.open}
	aria-controls={menu.menuId}
	onselect={handleSelect}
	onpointerenter={handlePointerenter}
	onkeydown={handleKeydown}
	onblur={handleBlur}
	{children}
>
	{#snippet trailing()}
		<span class="chevron" aria-hidden="true"></span>
	{/snippet}
</MenuItemBase>

<style>
	@layer bd.components {
		.chevron {
			flex: none;
			box-sizing: border-box;
			inline-size: calc(var(--menu-indicator-size) * 0.4);
			block-size: calc(var(--menu-indicator-size) * 0.4);
			border: solid currentcolor;
			border-width: 0 calc(var(--menu-indicator-size) * 0.14)
				calc(var(--menu-indicator-size) * 0.14) 0;
			transform: rotate(-45deg);
		}

		.chevron:dir(rtl) {
			transform: rotate(135deg);
		}
	}
</style>
