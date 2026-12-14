<script lang="ts" module>
	import type { Snippet } from 'svelte';

	import type { ButtonElementProps } from '#lib/primitives/button/Button.svelte';

	/** Attributes to spread on a custom element that opens the menu. */
	export type MenuTriggerAttributes = {
		/** Id the menu uses to label itself and to return focus. */
		id: string;
		/** Anchors the menu to the element; merge it with any style of your own. */
		style: string;
		/** Tells assistive technology the element opens a menu. */
		'aria-haspopup': 'menu';
		/** Whether the menu is currently shown. */
		'aria-expanded': boolean;
		/** Id of the menu the element controls. */
		'aria-controls': string;
		/** Id of the menu the element toggles. */
		popovertarget: string;
		/** Remembers that the menu was opened with the keyboard. */
		onclick: (event: MouseEvent & { currentTarget: HTMLElement }) => void;
		/** Opens the menu with ArrowDown or ArrowUp. */
		onkeydown: (event: KeyboardEvent & { currentTarget: HTMLElement }) => void;
	};

	/**
	 * Props of `Menu.Trigger`, the button that opens the menu. Also accepts any `Button` prop but
	 * `href`. Pass a `trigger` snippet to render your own `<button>` instead, such as an avatar.
	 *
	 * @example
	 * ```svelte
	 * <script lang="ts">
	 * 	import { Menu } from 'brutal-diamond';
	 * <\/script>
	 *
	 * <Menu.Root>
	 * 	<Menu.Trigger variant="secondary">Options</Menu.Trigger>
	 * 	<Menu.Content label="Options">
	 * 		<Menu.Item>Settings</Menu.Item>
	 * 	</Menu.Content>
	 * </Menu.Root>
	 *
	 * <Menu.Root>
	 * 	<Menu.Trigger>
	 * 		{#snippet trigger(props)}
	 * 			<button type="button" aria-label="Account" {...props}>
	 * 				<img src="/avatar.png" alt="" />
	 * 			</button>
	 * 		{/snippet}
	 * 	</Menu.Trigger>
	 * 	<Menu.Content label="Account">
	 * 		<Menu.Item>Sign out</Menu.Item>
	 * 	</Menu.Content>
	 * </Menu.Root>
	 * ```
	 */
	export type MenuTriggerProps = Omit<
		ButtonElementProps,
		'type' | 'role' | 'id' | 'popovertarget' | 'popovertargetaction'
	> & {
		/** Renders your own `<button>` with these attributes instead of a `Button`. */
		trigger?: Snippet<[MenuTriggerAttributes]>;
	};
</script>

<script lang="ts">
	import Button from '#lib/primitives/button/Button.svelte';
	import { getMenu } from './context';

	let {
		variant = 'outline',
		style,
		children,
		trigger,
		onkeydown,
		onclick,
		...rest
	}: MenuTriggerProps = $props();

	const DISABLED = ':disabled, [aria-disabled="true"]';

	const menu = getMenu('Menu.Trigger');
	const anchorStyle = $derived(`anchor-name: ${menu.anchorName};${style ? ` ${style}` : ''}`);

	function handleClick(event: MouseEvent & { currentTarget: HTMLElement }): void {
		onclick?.(event as MouseEvent & { currentTarget: HTMLButtonElement });
		if (event.defaultPrevented) return;

		const isKeyboard = event.detail === 0;
		if (isKeyboard) menu.expect('first');
	}

	function handleKeydown(event: KeyboardEvent & { currentTarget: HTMLElement }): void {
		onkeydown?.(event as KeyboardEvent & { currentTarget: HTMLButtonElement });
		if (event.defaultPrevented) return;

		const isDown = event.key === 'ArrowDown';
		const isUp = event.key === 'ArrowUp';
		if (!isDown && !isUp) return;
		if (event.currentTarget.matches(DISABLED)) return;

		event.preventDefault();
		menu.show(isDown ? 'first' : 'last');
	}
</script>

{#if trigger}
	{@render trigger({
		id: menu.triggerId,
		style: anchorStyle,
		'aria-haspopup': 'menu',
		'aria-expanded': menu.open,
		'aria-controls': menu.menuId,
		popovertarget: menu.menuId,
		onclick: handleClick,
		onkeydown: handleKeydown
	})}
{:else}
	<Button
		{...rest}
		{variant}
		id={menu.triggerId}
		style={anchorStyle}
		aria-haspopup="menu"
		aria-expanded={menu.open}
		aria-controls={menu.menuId}
		popovertarget={menu.menuId}
		onclick={handleClick}
		onkeydown={handleKeydown}
	>
		{@render children?.()}
	</Button>
{/if}
