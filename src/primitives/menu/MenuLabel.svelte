<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	/**
	 * Props of `Menu.Label`, a caption between the items of a menu. Also accepts any `<div>`
	 * attribute. To title a set of items, use `Menu.Group` instead.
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
	 * 		<Menu.Label>ada@example.com</Menu.Label>
	 * 		<Menu.Item>Profile</Menu.Item>
	 * 	</Menu.Content>
	 * </Menu.Root>
	 * ```
	 */
	export type MenuLabelProps = Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'role'> & {
		/** Text of the caption. */
		children?: Snippet;
	};
</script>

<script lang="ts">
	let { class: className, children, ...rest }: MenuLabelProps = $props();
</script>

<div {...rest} role="presentation" class={['label', className]}>
	{@render children?.()}
</div>

<style>
	@layer bd.components {
		.label {
			padding: var(--padding-item);
			font: var(--font-caption);
			text-transform: var(--text-transform);
			color: var(--color-muted);
			border-block-end: var(--border-thin);
		}
	}
</style>
