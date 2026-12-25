<script lang="ts" module>
	import type {
		SelectRootCustomProps,
		SelectValue
	} from '#lib/primitives/form/select/SelectRoot.svelte';

	/**
	 * Props of `Combobox.Root`, a labelled field whose input and items are yours to compose. With
	 * `multiple`, `value` is an array and the chosen items show as chips. Takes the same props as
	 * `Select.Root` without `options`: `label`, `id`, `name`, `required`, `disabled`, `value`,
	 * `onchange` and `class`.
	 *
	 * @example
	 * ```svelte
	 * <script lang="ts">
	 * 	import { Combobox } from 'brutal-diamond';
	 *
	 * 	let country = $state<'fr' | 'be'>();
	 * <\/script>
	 *
	 * <Combobox.Root label="Country" bind:value={country}>
	 * 	<Combobox.Input placeholder="Type a country" />
	 * 	<Combobox.Content messages={{ empty: 'No country found' }}>
	 * 		<Combobox.Item value="fr">France</Combobox.Item>
	 * 		<Combobox.Item value="be">Belgium</Combobox.Item>
	 * 	</Combobox.Content>
	 * </Combobox.Root>
	 * ```
	 */
	export type ComboboxRootProps<
		Multiple extends boolean = false,
		Value extends string = string
	> = Omit<SelectRootCustomProps<Multiple, Value>, 'options'>;
</script>

<script lang="ts" generics="Multiple extends boolean = false, Value extends string = string">
	import type { Component } from 'svelte';
	import SelectRoot from '#lib/primitives/form/select/SelectRoot.svelte';

	type LooseRootProps = Omit<SelectRootCustomProps, 'value' | 'multiple' | 'onchange'> & {
		multiple?: boolean;
		value?: string | string[];
		onchange?: (value: never) => void;
	};

	const Root = SelectRoot as unknown as Component<LooseRootProps>;

	let {
		value = $bindable(),
		onchange,
		children,
		...rest
	}: ComboboxRootProps<Multiple, Value> = $props();

	function handleChange(next: SelectValue<Multiple, Value>): void {
		value = next;
		onchange?.(next);
	}
</script>

<Root {...rest} {value} onchange={handleChange}>
	{@render children?.()}
</Root>
