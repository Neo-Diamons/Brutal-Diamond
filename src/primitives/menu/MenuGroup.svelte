<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	/**
	 * Props of `Menu.Group`, a titled set of `Menu.Item`s. Also accepts any `<div>` attribute.
	 *
	 * @example
	 * ```svelte
	 * <script lang="ts">
	 * 	import { Menu } from 'brutal-diamond';
	 * <\/script>
	 *
	 * <Menu.Root>
	 * 	<Menu.Trigger>View</Menu.Trigger>
	 * 	<Menu.Content label="View">
	 * 		<Menu.Group label="Layout">
	 * 			<Menu.Item>List</Menu.Item>
	 * 			<Menu.Item>Grid</Menu.Item>
	 * 		</Menu.Group>
	 * 	</Menu.Content>
	 * </Menu.Root>
	 * ```
	 */
	export type MenuGroupProps = Omit<
		HTMLAttributes<HTMLDivElement>,
		'children' | 'role' | 'aria-labelledby'
	> & {
		/** Title shown above the items of the group. */
		label: string;
		/** The `Menu.Item`s of the group. */
		children?: Snippet;
	};
</script>

<script lang="ts">
	let { label, class: className, children, ...rest }: MenuGroupProps = $props();

	const labelId = $props.id();
</script>

<div {...rest} role="group" class={['group', className]} aria-labelledby={labelId}>
	<span id={labelId} class="label" aria-hidden="true">{label}</span>
	{@render children?.()}
</div>

<style>
	@layer bd.components {
		.group {
			display: flex;
			flex-direction: column;
		}

		.label {
			padding: var(--padding-item);
			font: var(--font-caption);
			text-transform: var(--text-transform);
			color: var(--color-muted);
			border-block-end: var(--border-thin);
		}

		.group:not(:last-child) {
			border-block-end: var(--border-thin);
		}
	}
</style>
