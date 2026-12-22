<script lang="ts" module>
	import type {
		SelectItemProps,
		SelectItemState
	} from '#lib/primitives/form/select/SelectItem.svelte';

	/** What `Combobox.Item` hands to its `children` snippet. */
	export type ComboboxItemState = SelectItemState;

	/**
	 * Props of `Combobox.Item`, one choice with free content. Takes the same props as `Select.Item`: `value`, `label` and
	 * `disabled`. Also accepts any `<li>` attribute.
	 *
	 * @example
	 * ```svelte
	 * <script lang="ts">
	 * 	import { Badge, Combobox } from 'brutal-diamond';
	 * <\/script>
	 *
	 * <Combobox.Root label="Status">
	 * 	<Combobox.Input placeholder="Pick one" />
	 * 	<Combobox.Content>
	 * 		<Combobox.Item value="reading" label="Reading">
	 * 			{#snippet children({ selected })}
	 * 				<Badge variant={selected ? 'primary' : 'secondary'}>175</Badge> Reading
	 * 			{/snippet}
	 * 		</Combobox.Item>
	 * 	</Combobox.Content>
	 * </Combobox.Root>
	 * ```
	 */
	export type ComboboxItemProps = SelectItemProps;
</script>

<script lang="ts">
	import { getSelect } from '#lib/primitives/form/select/context';
	import SelectItem from '#lib/primitives/form/select/SelectItem.svelte';

	let props: ComboboxItemProps = $props();

	getSelect('Combobox.Item', 'Combobox.Root');
</script>

<SelectItem {...props} />
