<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	/**
	 * Props of `Select.Content`, the framed panel that holds the list of items. `class` goes on the
	 * panel; any other `<ul>` attribute goes on the list.
	 *
	 * @example
	 * ```svelte
	 * <script lang="ts">
	 * 	import { Select } from 'brutal-diamond';
	 * <\/script>
	 *
	 * <Select.Root label="Status">
	 * 	<Select.Trigger placeholder="Pick one" />
	 * 	<Select.Content>
	 * 		<Select.Item value="all">All</Select.Item>
	 * 		<Select.Item value="done">Done</Select.Item>
	 * 	</Select.Content>
	 * </Select.Root>
	 * ```
	 */
	export type SelectContentProps = Omit<
		HTMLAttributes<HTMLUListElement>,
		'children' | 'role' | 'id'
	> & {
		/** The `Select.Item`s to offer. */
		children?: Snippet;
	};
</script>

<script lang="ts">
	import SelectPanel from './SelectPanel.svelte';

	let { children, ...rest }: SelectContentProps = $props();
</script>

<SelectPanel {...rest}>
	{@render children?.()}
</SelectPanel>
