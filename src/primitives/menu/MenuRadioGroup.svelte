<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	/**
	 * Props of `Menu.RadioGroup`, a titled set of `Menu.RadioItem`s of which one is chosen. Also
	 * accepts any `<div>` attribute.
	 *
	 * @example
	 * ```svelte
	 * <script lang="ts">
	 * 	import { Menu } from 'brutal-diamond';
	 *
	 * 	let layout = $state<'list' | 'grid'>('list');
	 * <\/script>
	 *
	 * <Menu.Root>
	 * 	<Menu.Trigger>Layout</Menu.Trigger>
	 * 	<Menu.Content label="Layout">
	 * 		<Menu.RadioGroup label="Show as" bind:value={layout}>
	 * 			<Menu.RadioItem value="list">List</Menu.RadioItem>
	 * 			<Menu.RadioItem value="grid">Grid</Menu.RadioItem>
	 * 		</Menu.RadioGroup>
	 * 	</Menu.Content>
	 * </Menu.Root>
	 * ```
	 */
	export type MenuRadioGroupProps<Value extends string = string> = Omit<
		HTMLAttributes<HTMLDivElement>,
		'children' | 'role' | 'aria-labelledby'
	> & {
		/** Title shown above the items of the group. */
		label: string;
		/** Value of the chosen item. Bindable; its type narrows to the union of your values. */
		value?: Value;
		/** The `Menu.RadioItem`s of the group. */
		children?: Snippet;
	};
</script>

<script lang="ts" generics="Value extends string = string">
	import { setContext } from 'svelte';
	import MenuGroup from './MenuGroup.svelte';
	import { MENU_RADIO, type MenuRadioContext } from './context';

	let { label, value = $bindable(), children, ...rest }: MenuRadioGroupProps<Value> = $props();

	setContext<MenuRadioContext>(MENU_RADIO, {
		get value() {
			return value;
		},
		choose(next) {
			value = next as Value;
		}
	});
</script>

<MenuGroup {...rest} {label}>{@render children?.()}</MenuGroup>
