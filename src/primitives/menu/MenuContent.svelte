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
		/** The `Menu.Item`s and `Menu.Group`s to offer. */
		children?: Snippet;
	};
</script>

<script lang="ts">
	import { findTypeaheadMatch } from '../form/select/typeahead';
	import { playExit } from '../utils/exit';
	import { getMenu } from './context';
	import { targetIndex } from './keys';

	const TYPEAHEAD_DELAY = 500;
	const ITEM_SELECTOR = '[role="menuitem"]:not([aria-disabled="true"])';

	let { label, class: className, children, onkeydown, ...rest }: MenuContentProps = $props();

	const menu = getMenu('Menu.Content');
	let typed = '';
	let lastTypedAt = 0;

	function enabledItems(panel: HTMLElement): HTMLElement[] {
		return Array.from(panel.querySelectorAll<HTMLElement>(ITEM_SELECTOR));
	}

	/**
	 * Keeps the native popover in step with `menu.open`.
	 *
	 * @param panel - The popover element to synchronise.
	 */
	function syncOpen(panel: HTMLElement): void {
		$effect(() => {
			const isOpen = panel.matches(':popover-open');
			if (menu.open && !isOpen) panel.showPopover();
			else if (!menu.open && isOpen) panel.hidePopover();
		});
	}

	function animateExit(event: ToggleEvent): void {
		const isClosing = event.newState === 'closed';
		if (!isClosing) return;

		playExit(event.currentTarget as HTMLElement, { scale: 0.94 });
	}

	function focusEntry(panel: HTMLElement): void {
		const items = enabledItems(panel);
		const entry = menu.takeEntry();
		const target = entry === 'last' ? items.at(-1) : entry === 'first' ? items[0] : undefined;

		(target ?? panel).focus();
	}

	function restoreTriggerFocus(panel: HTMLElement): void {
		const active = document.activeElement;
		const isLost = active === document.body || panel.contains(active);
		if (isLost) document.getElementById(menu.triggerId)?.focus();
	}

	function syncState(event: ToggleEvent): void {
		const panel = event.currentTarget as HTMLElement;
		const isOpening = event.newState === 'open';
		menu.open = isOpening;

		if (isOpening) focusEntry(panel);
		else restoreTriggerFocus(panel);
	}

	function typeahead(panel: HTMLElement, char: string): void {
		const now = Date.now();
		const isFresh = now - lastTypedAt > TYPEAHEAD_DELAY;
		typed = (isFresh ? '' : typed) + char;
		lastTypedAt = now;

		const items = enabledItems(panel);
		const entries = items.map((item, index) => ({
			value: String(index),
			label: item.textContent?.trim() ?? ''
		}));
		const current = items.indexOf(document.activeElement as HTMLElement);
		const match = findTypeaheadMatch(entries, typed, current < 0 ? undefined : String(current));
		if (match === undefined) return;

		items[Number(match)].focus();
	}

	function isTypeable(event: KeyboardEvent): boolean {
		const isCharacter = event.key.length === 1;
		const hasModifier = event.ctrlKey || event.metaKey || event.altKey;
		const isSpaceOnItem = event.key === ' ' && (event.target as HTMLElement).role === 'menuitem';
		const isSpaceStartingNothing = event.key === ' ' && Date.now() - lastTypedAt > TYPEAHEAD_DELAY;

		return isCharacter && !hasModifier && !(isSpaceOnItem && isSpaceStartingNothing);
	}

	function handleKeydown(event: KeyboardEvent & { currentTarget: HTMLDivElement }): void {
		onkeydown?.(event);
		if (event.defaultPrevented) return;

		const panel = event.currentTarget;
		if (event.key === 'Tab') {
			menu.hide();
			return;
		}

		if (isTypeable(event)) {
			event.preventDefault();
			typeahead(panel, event.key);
			return;
		}

		const items = enabledItems(panel);
		const current = items.indexOf(document.activeElement as HTMLElement);
		const index = targetIndex(event.key, current, items.length);
		if (index === undefined) return;

		event.preventDefault();
		items[index].focus();
	}
</script>

<div
	{...rest}
	{@attach syncOpen}
	id={menu.menuId}
	class={['panel', menu.placement, className]}
	style:position-anchor={menu.anchorName}
	role="menu"
	tabindex="-1"
	aria-label={label}
	aria-labelledby={label ? undefined : menu.triggerId}
	popover="auto"
	onbeforetoggle={animateExit}
	ontoggle={syncState}
	onkeydown={handleKeydown}
>
	{@render children?.()}
</div>

<style>
	@layer bd.components {
		@position-try --menu-right-start {
			position-area: right span-bottom;
			margin-inline: var(--gap-xs) 0;
		}

		@position-try --menu-right-end {
			position-area: right span-top;
			margin-inline: var(--gap-xs) 0;
		}

		@position-try --menu-left-start {
			position-area: left span-bottom;
			margin-inline: 0 var(--gap-xs);
		}

		@position-try --menu-left-end {
			position-area: left span-top;
			margin-inline: 0 var(--gap-xs);
		}

		.panel {
			inset: auto;
			margin: 0;
			width: max-content;
			min-width: max(var(--menu-min-width), anchor-size(width));
			max-width: min(var(--width-dialog), 90vw);
			max-height: var(--menu-max-height);
			overflow-y: auto;
			padding: 0;
			flex-direction: column;
			background-color: var(--menu-bg);
			color: var(--menu-fg);
			border: var(--border-thin);
			border-radius: var(--radius-sharp);
			box-shadow: var(--menu-shadow);
			outline: none;
			transform-origin: var(--panel-origin);
		}

		.panel:popover-open {
			display: flex;
			transition:
				opacity var(--duration-overlay) ease,
				transform var(--duration-overlay) var(--ease-pop);

			@starting-style {
				opacity: 0;
				transform: scale(0.94);
			}
		}

		.bottom-start {
			--panel-origin: top left;
			position-area: bottom span-right;
			margin-block-start: var(--gap-xs);
			position-try-fallbacks: flip-block;
		}

		.bottom-end {
			--panel-origin: top right;
			position-area: bottom span-left;
			margin-block-start: var(--gap-xs);
			position-try-fallbacks: flip-block;
		}

		.top-start {
			--panel-origin: bottom left;
			position-area: top span-right;
			margin-block-end: var(--gap-xs);
			position-try-fallbacks: flip-block;
		}

		.top-end {
			--panel-origin: bottom right;
			position-area: top span-left;
			margin-block-end: var(--gap-xs);
			position-try-fallbacks: flip-block;
		}

		.right-start {
			--panel-origin: left center;
			position-area: right span-bottom;
			margin-inline-start: var(--gap-xs);
			position-try-fallbacks: --menu-left-start, --menu-right-end, --menu-left-end;
		}

		.right-end {
			--panel-origin: left center;
			position-area: right span-top;
			margin-inline-start: var(--gap-xs);
			position-try-fallbacks: --menu-left-end, --menu-right-start, --menu-left-start;
		}

		.left-start {
			--panel-origin: right center;
			position-area: left span-bottom;
			margin-inline-end: var(--gap-xs);
			position-try-fallbacks: --menu-right-start, --menu-left-end, --menu-right-end;
		}

		.left-end {
			--panel-origin: right center;
			position-area: left span-top;
			margin-inline-end: var(--gap-xs);
			position-try-fallbacks: --menu-right-end, --menu-left-start, --menu-right-start;
		}
	}
</style>
