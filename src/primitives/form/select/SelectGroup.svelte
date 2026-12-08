<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { HTMLLiAttributes } from 'svelte/elements';

	/**
	 * Props of `Select.Group`, a titled set of `Select.Item`s. Also accepts any `<li>` attribute.
	 *
	 * @example
	 * ```svelte
	 * <script lang="ts">
	 * 	import { Select } from 'brutal-diamond';
	 * <\/script>
	 *
	 * <Select.Root label="Produce">
	 * 	<Select.Trigger placeholder="Pick one" />
	 * 	<Select.Content>
	 * 		<Select.Group label="Vegetables">
	 * 			<Select.Item value="carrot">Carrot</Select.Item>
	 * 		</Select.Group>
	 * 		<Select.Group label="Fruits">
	 * 			<Select.Item value="apple">Apple</Select.Item>
	 * 		</Select.Group>
	 * 	</Select.Content>
	 * </Select.Root>
	 * ```
	 */
	export type SelectGroupProps = Omit<HTMLLiAttributes, 'children' | 'role' | 'aria-labelledby'> & {
		/** Title shown above the items of the group. */
		label: string;
		/** The `Select.Item`s of the group. */
		children?: Snippet;
	};
</script>

<script lang="ts">
	import { setContext } from 'svelte';
	import { SvelteSet } from 'svelte/reactivity';
	import { SELECT_GROUP, getSelect, type SelectGroupContext } from './context';

	let { label, class: className, children, ...rest }: SelectGroupProps = $props();

	const select = getSelect('Select.Group');

	const labelId = $props.id();
	const visibleValues = new SvelteSet<string>();

	setContext<SelectGroupContext>(SELECT_GROUP, {
		setVisible(value, visible) {
			if (visible) visibleValues.add(value);
			else visibleValues.delete(value);

			return () => visibleValues.delete(value);
		}
	});
</script>

<li
	{...rest}
	role="group"
	hidden={select.query !== '' && visibleValues.size === 0}
	class={['group', className]}
	aria-labelledby={labelId}
>
	<span id={labelId} class="label">{label}</span>
	<ul role="presentation" class="items">
		{@render children?.()}
	</ul>
</li>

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

		.items {
			display: flex;
			flex-direction: column;
			margin: 0;
			padding: 0;
			list-style: none;
		}

		.group[hidden] {
			display: none;
		}

		.group:not(:last-child) {
			border-block-end: var(--border-thin);
		}
	}
</style>
