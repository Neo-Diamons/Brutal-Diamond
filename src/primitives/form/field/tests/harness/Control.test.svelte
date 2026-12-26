<script lang="ts">
	import Checkbox from '#lib/primitives/form/checkbox/Checkbox.svelte';
	import { Combobox } from '#lib/primitives/form/combobox';
	import { Select } from '#lib/primitives/form/select';
	import Field, { type FieldProps } from '#lib/primitives/form/field/Field.svelte';

	let {
		kind,
		...props
	}: Omit<FieldProps, 'children'> & { kind: 'checkbox' | 'select' | 'custom-select' | 'combobox' } =
		$props();
</script>

<Field {...props}>
	{#snippet children(control)}
		{#if kind === 'checkbox'}
			<Checkbox {...control} />
		{:else if kind === 'custom-select'}
			<Select.Root id={control.id} required={control.required}>
				<Select.Trigger
					aria-describedby={control['aria-describedby']}
					aria-invalid={control['aria-invalid']}
				/>
				<Select.Content>
					<Select.Item value="a" label="A" />
				</Select.Content>
			</Select.Root>
		{:else if kind === 'combobox'}
			<Combobox.Root id={control.id} required={control.required}>
				<Combobox.Input
					aria-describedby={control['aria-describedby']}
					aria-invalid={control['aria-invalid']}
				/>
				<Combobox.Content>
					<Combobox.Item value="a">A</Combobox.Item>
				</Combobox.Content>
			</Combobox.Root>
		{:else}
			<Select.Root options={[{ value: 'a', label: 'A' }]} {...control} />
		{/if}
	{/snippet}
</Field>
