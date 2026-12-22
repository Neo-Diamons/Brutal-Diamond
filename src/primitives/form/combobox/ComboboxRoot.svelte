<script lang="ts" module>
	import type { SelectRootCustomProps } from '#lib/primitives/form/select/SelectRoot.svelte';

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
	 * 	let country = $state<string>();
	 * <\/script>
	 *
	 * <Combobox.Root label="Country" bind:value={country}>
	 * 	<Combobox.Input placeholder="Type a country" />
	 * 	<Combobox.Content emptyMessage="No country found">
	 * 		<Combobox.Item value="fr">France</Combobox.Item>
	 * 		<Combobox.Item value="be">Belgium</Combobox.Item>
	 * 	</Combobox.Content>
	 * </Combobox.Root>
	 * ```
	 */
	export type ComboboxRootProps = DistributiveOmit<SelectRootCustomProps, 'options'> & {
		/** A `Combobox.Input` and a `Combobox.Content`. */
		children?: SelectRootCustomProps['children'];
	};

	type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;
</script>

<script lang="ts">
	import type { Component } from 'svelte';
	import SelectRoot from '#lib/primitives/form/select/SelectRoot.svelte';

	type LooseRootProps = Omit<SelectRootCustomProps, 'value' | 'multiple' | 'onchange'> & {
		multiple?: boolean;
		value?: string | string[];
		onchange?: (value: never) => void;
	};

	const Root = SelectRoot as unknown as Component<LooseRootProps, object, 'value'>;

	let { value = $bindable(), children, ...rest }: ComboboxRootProps = $props();
</script>

<Root {...rest} bind:value>
	{@render children?.()}
</Root>
