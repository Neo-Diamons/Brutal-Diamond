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
	 * 	let layout = $state('list');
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
	export type MenuRadioGroupProps = Omit<
		HTMLAttributes<HTMLDivElement>,
		'children' | 'role' | 'aria-labelledby'
	> & {
		/** Title shown above the items of the group. */
		label: string;
		/** Value of the chosen item. Bindable. */
		value?: string;
		/** The `Menu.RadioItem`s of the group. */
		children?: Snippet;
	};
</script>

<script lang="ts">
	import { setContext } from 'svelte';
	import MenuGroup from './MenuGroup.svelte';
	import { MENU_RADIO, type MenuRadioContext } from './context';

	let { label, value = $bindable(), children, ...rest }: MenuRadioGroupProps = $props();

	setContext<MenuRadioContext>(MENU_RADIO, {
		get value() {
			return value;
		},
		choose(next) {
			value = next;
		}
	});
</script>

<MenuGroup {...rest} {label}>{@render children?.()}</MenuGroup>
