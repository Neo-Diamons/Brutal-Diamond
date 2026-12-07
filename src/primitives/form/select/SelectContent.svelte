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
	import { getSelect } from './context';

	let { class: className, children, ...rest }: SelectContentProps = $props();

	const select = getSelect('Select.Content');

	function keepTriggerFocus(event: MouseEvent): void {
		event.preventDefault();
	}
</script>

<div
	class={['panel', className]}
	data-closed={select.open ? undefined : ''}
	role="presentation"
	onmousedown={keepTriggerFocus}
>
	<ul {...rest} id={select.listboxId} role="listbox" class="list" aria-labelledby={select.labelId}>
		{@render children?.()}
	</ul>
</div>

<style>
	@layer bd.components {
		.panel {
			position: absolute;
			top: 100%;
			inset-inline: 0;
			z-index: 10;
			margin: var(--gap-xs) 0 0;
			max-height: var(--select-max-height);
			overflow-y: auto;
			background-color: var(--bg-main);
			border: var(--border-thin);
			border-radius: var(--radius-sharp);
			box-shadow: var(--shadow-flat);

			transform-origin: top center;
			transition:
				opacity var(--duration-overlay) ease,
				transform var(--duration-overlay) var(--ease-pop);
		}

		.panel[data-closed] {
			visibility: hidden;
			opacity: 0;
			transform: translateY(calc(-1 * var(--space-3))) scale(0.97);
			pointer-events: none;
			transition:
				opacity var(--duration-overlay) ease,
				transform var(--duration-overlay) var(--ease-pop),
				visibility var(--duration-overlay) linear;
		}

		.list {
			display: flex;
			flex-direction: column;
			margin: 0;
			padding: 0;
			list-style: none;
		}
	}
</style>
