<script lang="ts" module>
	import type { SelectGroupProps } from '#lib/primitives/form/select/SelectGroup.svelte';

	/**
	 * Props of `Combobox.Group`, a titled set of `Combobox.Item`s. Also accepts any `<li>` attribute.
	 *
	 * @example
	 * ```svelte
	 * <script lang="ts">
	 * 	import { Combobox } from 'brutal-diamond';
	 * <\/script>
	 *
	 * <Combobox.Root label="Produce">
	 * 	<Combobox.Input placeholder="Pick one" />
	 * 	<Combobox.Content>
	 * 		<Combobox.Group label="Fruits">
	 * 			<Combobox.Item value="apple">Apple</Combobox.Item>
	 * 		</Combobox.Group>
	 * 	</Combobox.Content>
	 * </Combobox.Root>
	 * ```
	 */
	export type ComboboxGroupProps = SelectGroupProps;
</script>

<script lang="ts">
	import { getSelect } from '#lib/primitives/form/select/context';
	import SelectGroup from '#lib/primitives/form/select/SelectGroup.svelte';

	let props: ComboboxGroupProps = $props();

	getSelect('Combobox.Group', 'Combobox.Root');
</script>

<SelectGroup {...props} />
