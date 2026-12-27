<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { HTMLButtonAttributes } from 'svelte/elements';

	import type { MenuItemVariant } from '#lib/primitives/menu/MenuItem.svelte';

	/** Props shared by every kind of menu item; `Menu.Item` and its siblings wrap this. */
	export type MenuItemBaseProps = Omit<
		HTMLButtonAttributes,
		'children' | 'type' | 'role' | 'tabindex' | 'aria-disabled' | 'aria-checked' | 'onselect'
	> & {
		/** ARIA role of the item. Defaults to `'menuitem'`. */
		role?: 'menuitem' | 'menuitemcheckbox' | 'menuitemradio';
		/** Visual style. Defaults to `'default'`. */
		variant?: MenuItemVariant;
		/** Prevents choosing this item. Defaults to `false`. */
		disabled?: boolean;
		/** State of a checkbox or radio item; leave it out for a plain item. */
		checked?: boolean;
		/** Marker drawn before the content of a checkbox or radio item. */
		indicator?: 'check' | 'radio';
		/** Keyboard shortcut shown after the content. */
		shortcut?: string;
		/** Called after the pointer or keyboard activates the item, before `onselect`. */
		onactivate?: () => void;
		/** Called when the item is chosen, before the menu closes. Call `preventDefault` to keep it open. */
		onselect?: (event: MouseEvent) => void;
		/** Whether choosing the item closes the whole menu. Defaults to `true`. */
		closes?: boolean;
		/** Content placed after the text and the shortcut, such as the arrow of a sub-menu trigger. */
		trailing?: Snippet;
		/** Content of the item. */
		children?: Snippet;
	};
</script>

<script lang="ts">
	import { Kbd } from '#lib/primitives/kbd';
	import { getMenu } from '#lib/primitives/menu/context';
	import { shortcutText } from '#lib/primitives/menu/items';

	let {
		role = 'menuitem',
		variant = 'default',
		disabled = false,
		checked,
		indicator,
		shortcut,
		closes = true,
		trailing,
		class: className,
		children,
		onclick,
		onactivate,
		onselect,
		onpointermove,
		...rest
	}: MenuItemBaseProps = $props();

	const menu = getMenu('Menu.Item');

	function handleClick(event: MouseEvent & { currentTarget: HTMLButtonElement }): void {
		if (disabled) return;

		onclick?.(event);
		if (event.defaultPrevented) return;

		onactivate?.();
		onselect?.(event);
		if (event.defaultPrevented) return;

		if (closes) menu.dismiss();
	}

	function handlePointermove(event: PointerEvent & { currentTarget: HTMLButtonElement }): void {
		onpointermove?.(event);
		if (disabled) return;
		if (menu.isGraced(event.clientX, event.clientY)) return;

		const item = event.currentTarget;
		if (document.activeElement !== item) item.focus();
	}
</script>

<button
	{...rest}
	type="button"
	{role}
	tabindex="-1"
	data-part="menu-item"
	class={['item', variant, className]}
	aria-disabled={disabled || undefined}
	aria-checked={checked}
	onclick={handleClick}
	onpointermove={handlePointermove}
>
	{#if indicator}
		<span class={['indicator', indicator]} aria-hidden="true"></span>
	{/if}
	<span class="text" data-menu-text>{@render children?.()}</span>
	{#if shortcut}
		<Kbd variant="plain" class="shortcut" aria-hidden="true">{shortcutText(shortcut)}</Kbd>
	{/if}
	{@render trailing?.()}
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
			padding: var(--menu-item-padding, var(--padding-control));
			block-size: var(
				--menu-item-height,
				calc(1lh + 2 * var(--padding-action-block) + var(--border-width-thin))
			);
			text-align: start;
			font: var(--font-field);
			color: var(--menu-item-fg);
			background-color: var(--menu-item-bg, var(--menu-bg));
			border: 0;
			border-block-end: var(--border-width-thin) solid transparent;
			border-radius: var(--menu-item-radius, 0);
			outline: var(--outline-hidden);
			outline-offset: var(--outline-inset-offset);
			cursor: pointer;
			transition:
				background-color var(--duration-press) ease,
				color var(--duration-press) ease,
				box-shadow var(--duration-press) ease;
		}

		.item:has(~ :global(:not([popover]))) {
			border-block-end-color: var(--menu-item-divider-color, var(--color-line));
		}

		.item:focus {
			background-color: var(--menu-item-active-bg);
			color: var(--menu-item-active-fg);
			box-shadow: var(--menu-item-active-shadow);
			outline-color: var(--menu-item-active-outline-color);
		}

		.item:focus:dir(rtl) {
			box-shadow: var(--menu-item-active-shadow-rtl);
		}

		.item:active:not([aria-disabled='true']) {
			box-shadow: var(--menu-item-pressed-shadow);
		}

		.item:active:not([aria-disabled='true']):dir(rtl) {
			box-shadow: var(--menu-item-pressed-shadow-rtl);
		}

		.item.destructive {
			color: var(--menu-item-destructive-fg);
		}

		.item.destructive:focus {
			background-color: var(--button-destructive-bg, var(--bg-destructive));
			color: var(--color-on-destructive, var(--color-on-accent));
		}

		.text {
			display: flex;
			flex: 1;
			align-items: center;
			gap: var(--gap-xs);
			min-inline-size: 0;
		}

		.text > :global(svg) {
			flex: none;
			inline-size: var(--icon-size-md);
			block-size: var(--icon-size-md);
		}

		.item :global(.shortcut) {
			margin-inline-start: auto;
			color: var(--color-muted);
		}

		.item:focus :global(.shortcut) {
			color: inherit;
		}

		.indicator {
			flex: none;
			inline-size: var(--menu-indicator-size);
			block-size: var(--menu-indicator-size);
		}

		.indicator.check {
			box-sizing: border-box;
			inline-size: calc(var(--menu-indicator-size) * 0.5);
			block-size: var(--menu-indicator-size);
			margin-inline: calc(var(--menu-indicator-size) * 0.25);
			border: solid currentcolor;
			border-width: 0 calc(var(--menu-indicator-size) * 0.14)
				calc(var(--menu-indicator-size) * 0.14) 0;
			transform: translateY(-15%) rotate(45deg) scale(0);
		}

		.indicator.radio {
			display: grid;
			place-items: center;
			box-sizing: border-box;
			border: calc(var(--menu-indicator-size) * 0.12) solid currentcolor;
			border-radius: 50%;
		}

		.indicator.radio::after {
			content: '';
			inline-size: 50%;
			block-size: 50%;
			border-radius: 50%;
			background-color: currentcolor;
			transform: scale(0);
		}

		.item[aria-checked='true'] .indicator.check {
			transform: translateY(-15%) rotate(45deg) scale(1);
		}

		.item[aria-checked='true'] .indicator.radio::after {
			transform: scale(1);
		}

		.item[aria-disabled='true'] {
			opacity: var(--disabled-opacity, 1);
			background-color: var(--menu-item-disabled-bg, var(--bg-disabled));
			color: var(--menu-item-disabled-fg, var(--color-disabled));
			cursor: not-allowed;
		}
	}
</style>
