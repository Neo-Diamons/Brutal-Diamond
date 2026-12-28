<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	/**
	 * Props of `Menu.Content`, the framed panel that lists the menu's items. Also accepts any
	 * `<div>` attribute.
	 *
	 * @example
	 * ```svelte
	 * <script lang="ts">
	 * 	import { Menu } from 'brutal-diamond';
	 * <\/script>
	 *
	 * <Menu.Root>
	 * 	<Menu.Trigger>Account</Menu.Trigger>
	 * 	<Menu.Content label="Account">
	 * 		<Menu.Group label="Signed in">
	 * 			<Menu.Item>Profile</Menu.Item>
	 * 			<Menu.Item>Billing</Menu.Item>
	 * 		</Menu.Group>
	 * 		<Menu.Item variant="destructive">Sign out</Menu.Item>
	 * 	</Menu.Content>
	 * </Menu.Root>
	 * ```
	 */
	export type MenuContentProps = Omit<
		HTMLAttributes<HTMLDivElement>,
		'children' | 'role' | 'id' | 'popover'
	> & {
		/** Accessible name of the menu. Defaults to the text of the trigger. */
		label?: string;
		/** The `Menu.Item`s and `Menu.Group`s to offer, rendered when the menu first opens and kept from then on. */
		children?: Snippet;
	};
</script>

<script lang="ts">
	import { flushSync } from 'svelte';

	import { floating } from '#lib/utils/overlay/floating.svelte';
	import { getMenu } from './context';
	import { isCharacterKey, moveFocus } from '#lib/utils/keyboard/keys';
	import { createTypeahead } from '#lib/utils/keyboard/typeahead';
	import { itemText, ownItems } from './items';

	let {
		label,
		class: className,
		children,
		onkeydown,
		onbeforetoggle,
		...rest
	}: MenuContentProps = $props();

	const menu = getMenu('Menu.Content');
	const typeahead = createTypeahead();
	let rendered = $state(menu.open);

	$effect.pre(() => {
		if (menu.open) rendered = true;
	});

	function renderBeforeShow(event: ToggleEvent & { currentTarget: HTMLDivElement }): void {
		onbeforetoggle?.(event);
		const isFirstOpening = event.newState === 'open' && !rendered;
		if (!isFirstOpening) return;

		rendered = true;
		flushSync();
	}

	function focusEntry(panel: HTMLElement): void {
		const items = ownItems(panel);
		const entry = menu.takeEntry();
		const isHoverOpened = menu.parent && entry === 'pointer';
		if (isHoverOpened) return;

		const target = entry === 'last' ? items.at(-1) : entry === 'first' ? items[0] : undefined;

		(target ?? panel).focus();
	}

	function restoreTriggerFocus(panel: HTMLElement): void {
		const active = document.activeElement;
		const isLost = active === document.body || panel.contains(active);
		if (isLost) document.getElementById(menu.triggerId)?.focus();
	}

	function syncState(isOpening: boolean, panel: HTMLElement): void {
		menu.open = isOpening;

		if (isOpening) focusEntry(panel);
		else restoreTriggerFocus(panel);
	}

	function jumpToTyped(panel: HTMLElement, char: string): void {
		const items = ownItems(panel);
		const entries = items.map((item, index) => ({
			value: String(index),
			label: itemText(item)
		}));
		const current = items.indexOf(document.activeElement as HTMLElement);
		const match = typeahead.type(char, entries, current < 0 ? undefined : String(current));
		if (match === undefined) return;

		items[Number(match)].focus();
	}

	function isTypeable(event: KeyboardEvent): boolean {
		const isSpaceOnItem =
			event.key === ' ' && (event.target as HTMLElement).role?.startsWith('menuitem');
		const isSpaceStartingNothing = event.key === ' ' && !typeahead.isTyping;

		return isCharacterKey(event) && !(isSpaceOnItem && isSpaceStartingNothing);
	}

	function handleKeydown(event: KeyboardEvent & { currentTarget: HTMLDivElement }): void {
		onkeydown?.(event);
		if (event.defaultPrevented) return;

		const panel = event.currentTarget;
		const isFromSubMenu = (event.target as HTMLElement).closest('[role="menu"]') !== panel;
		if (isFromSubMenu) return;

		if (event.key === 'Tab') {
			menu.dismiss();
			return;
		}

		const closeKey = getComputedStyle(panel).direction === 'rtl' ? 'ArrowRight' : 'ArrowLeft';
		if (menu.parent && event.key === closeKey) {
			event.preventDefault();
			menu.hide();
			return;
		}

		if (isTypeable(event)) {
			event.preventDefault();
			jumpToTyped(panel, event.key);
			return;
		}

		const items = ownItems(panel);
		const current = items.indexOf(document.activeElement as HTMLElement);
		moveFocus(event, items, current);
	}
</script>

<div
	{...rest}
	{@attach floating({
		open: () => menu.open,
		anchor: () => document.getElementById(menu.triggerId),
		onchange: syncState
	})}
	id={menu.menuId}
	data-part="menu"
	class={['panel', menu.placement, className]}
	style:position-anchor={menu.anchorName}
	role="menu"
	tabindex="-1"
	aria-label={label}
	aria-labelledby={label ? undefined : menu.triggerId}
	popover="auto"
	onkeydown={handleKeydown}
	onbeforetoggle={renderBeforeShow}
>
	{#if rendered}
		{@render children?.()}
	{/if}
</div>

<style>
	@layer bd.components {
		@position-try --menu-right-start {
			position-area: right span-bottom;
			margin-inline: var(--menu-side-gap) 0;
		}

		@position-try --menu-right-end {
			position-area: right span-top;
			margin-inline: var(--menu-side-gap) 0;
		}

		@position-try --menu-left-start {
			position-area: left span-bottom;
			margin-inline: 0 var(--menu-side-gap);
		}

		@position-try --menu-left-end {
			position-area: left span-top;
			margin-inline: 0 var(--menu-side-gap);
		}

		.panel {
			inset: auto;
			margin: 0;
			width: max-content;
			min-width: max(var(--menu-min-width), anchor-size(width));
			max-width: min(var(--width-dialog), 90vw);
			max-height: var(--menu-max-height);
			overflow-y: auto;
			padding: var(--menu-padding, 0);
			flex-direction: column;
			background-color: var(--menu-bg);
			color: var(--menu-fg);
			border: var(--border-thin);
			border-radius: var(--menu-radius, var(--radius));
			box-shadow: var(--menu-shadow);
			outline: none;
			transform-origin: var(--bd-panel-origin);
			--bd-panel-scale-x: 1;
			--bd-panel-scale-y: 0.94;
		}

		.panel:popover-open {
			display: flex;
			transition:
				opacity var(--duration-overlay) ease,
				transform var(--duration-overlay) var(--ease-pop);

			@starting-style {
				opacity: 0;
				transform: scale(var(--bd-panel-scale-x), var(--bd-panel-scale-y));
			}
		}

		.bottom-start {
			--bd-panel-origin: top left;
			position-area: self-block-end span-self-inline-end;
			margin-block-start: calc(var(--gap-xs) + var(--shadow-offset) * 2);
			position-try-fallbacks: flip-block;
		}

		.bottom-end {
			--bd-panel-origin: top right;
			position-area: self-block-end span-self-inline-start;
			margin-block-start: calc(var(--gap-xs) + var(--shadow-offset) * 2);
			position-try-fallbacks: flip-block;
		}

		.top-start {
			--bd-panel-origin: bottom left;
			position-area: self-block-start span-self-inline-end;
			margin-block-end: calc(var(--gap-xs) + var(--shadow-offset) * 2);
			position-try-fallbacks: flip-block;
		}

		.top-end {
			--bd-panel-origin: bottom right;
			position-area: self-block-start span-self-inline-start;
			margin-block-end: calc(var(--gap-xs) + var(--shadow-offset) * 2);
			position-try-fallbacks: flip-block;
		}

		.bottom-start:dir(rtl) {
			--bd-panel-origin: top right;
		}

		.bottom-end:dir(rtl) {
			--bd-panel-origin: top left;
		}

		.top-start:dir(rtl) {
			--bd-panel-origin: bottom right;
		}

		.top-end:dir(rtl) {
			--bd-panel-origin: bottom left;
		}

		.right-start {
			--bd-panel-scale-x: 0.94;
			--bd-panel-scale-y: 1;
			--bd-panel-origin: left top;
			position-area: right span-bottom;
			margin-inline-start: var(--menu-side-gap);
			position-try-fallbacks: --menu-left-start, --menu-right-end, --menu-left-end;
		}

		.right-end {
			--bd-panel-scale-x: 0.94;
			--bd-panel-scale-y: 1;
			--bd-panel-origin: left bottom;
			position-area: right span-top;
			margin-inline-start: var(--menu-side-gap);
			position-try-fallbacks: --menu-left-end, --menu-right-start, --menu-left-start;
		}

		.left-start {
			--bd-panel-scale-x: 0.94;
			--bd-panel-scale-y: 1;
			--bd-panel-origin: right top;
			position-area: left span-bottom;
			margin-inline-end: var(--menu-side-gap);
			position-try-fallbacks: --menu-right-start, --menu-left-end, --menu-right-end;
		}

		.left-end {
			--bd-panel-scale-x: 0.94;
			--bd-panel-scale-y: 1;
			--bd-panel-origin: right bottom;
			position-area: left span-top;
			margin-inline-end: var(--menu-side-gap);
			position-try-fallbacks: --menu-right-end, --menu-left-start, --menu-right-start;
		}
	}
</style>
