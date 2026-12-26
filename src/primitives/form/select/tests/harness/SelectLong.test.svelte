<script lang="ts">
	import { Combobox } from '#lib/primitives/form/combobox';
	import { Select } from '#lib/primitives/form/select';

	let { kind }: { kind: 'custom' | 'native' | 'combobox' } = $props();
	const long =
		'An extraordinarily long option label that keeps going well past any reasonable width of a form field';
</script>

<div data-testid="host" style="position: absolute; top: 0; left: 0">
	{#if kind === 'native'}
		<Select.Root
			label="Long"
			value="a"
			options={[
				{ value: 'a', label: long },
				{ value: 'b', label: 'Short' }
			]}
		/>
	{:else if kind === 'combobox'}
		<Combobox.Root label="Long" value="a">
			<Combobox.Input />
			<Combobox.Content>
				<Combobox.Item value="a">{long}</Combobox.Item>
			</Combobox.Content>
		</Combobox.Root>
	{:else}
		<Select.Root label="Long" value="a">
			<Select.Trigger />
			<Select.Content>
				<Select.Item value="a">{long}</Select.Item>
				<Select.Item value="b">Short</Select.Item>
			</Select.Content>
		</Select.Root>
	{/if}
</div>
