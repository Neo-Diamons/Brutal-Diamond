<script lang="ts" module>
	import type { SelectRootCustomProps } from '#lib/primitives/form/select/SelectRoot.svelte';

	/**
	 * Props of `Combobox.Root`, a labelled field whose input and items are yours to compose.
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
	export type ComboboxRootProps = Omit<SelectRootCustomProps, 'options'> & {
		/** A `Combobox.Input` and a `Combobox.Content`. */
		children?: SelectRootCustomProps['children'];
	};
</script>

<script lang="ts">
	import SelectRoot from '#lib/primitives/form/select/SelectRoot.svelte';

	let { value = $bindable(), children, ...rest }: ComboboxRootProps = $props();
</script>

<SelectRoot {...rest} bind:value>
	{@render children?.()}
</SelectRoot>
