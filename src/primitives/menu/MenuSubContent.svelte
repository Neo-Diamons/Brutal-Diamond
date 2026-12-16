<script lang="ts" module>
	import type { MenuContentProps } from './MenuContent.svelte';

	/**
	 * Props of `Menu.SubContent`, the panel of a sub-menu. It opens beside its `Menu.SubTrigger`,
	 * on the other side when there is no room or the text runs right to left. Accepts the same
	 * props as `Menu.Content`.
	 *
	 * @example
	 * ```svelte
	 * <script lang="ts">
	 * 	import { Menu } from 'brutal-diamond';
	 * <\/script>
	 *
	 * <Menu.Root>
	 * 	<Menu.Trigger>Edit</Menu.Trigger>
	 * 	<Menu.Content label="Edit">
	 * 		<Menu.Sub>
	 * 			<Menu.SubTrigger>Transform</Menu.SubTrigger>
	 * 			<Menu.SubContent label="Transform">
	 * 				<Menu.Item>Uppercase</Menu.Item>
	 * 				<Menu.Item>Lowercase</Menu.Item>
	 * 			</Menu.SubContent>
	 * 		</Menu.Sub>
	 * 	</Menu.Content>
	 * </Menu.Root>
	 * ```
	 */
	export type MenuSubContentProps = MenuContentProps;
</script>

<script lang="ts">
	import MenuContent from './MenuContent.svelte';

	let props: MenuSubContentProps = $props();
</script>

<MenuContent {...props} />
