<script lang="ts">
	import { Checkbox } from '#lib/primitives/form/checkbox';
	import { Combobox } from '#lib/primitives/form/combobox';
	import { Field } from '#lib/primitives/form/field';
	import { Input } from '#lib/primitives/form/input';
	import { InputFile } from '#lib/primitives/form/input-file';
	import { InputNumber } from '#lib/primitives/form/input-number';
	import { Radio } from '#lib/primitives/form/radio';
	import { Select } from '#lib/primitives/form/select';
	import { Slider } from '#lib/primitives/form/slider';
	import { Switch } from '#lib/primitives/form/switch';
	import { Textarea } from '#lib/primitives/form/textarea';
</script>

<Input aria-label="Input" />
<InputNumber aria-label="Number" />
<InputFile aria-label="File" />
<Textarea aria-label="Textarea" />
<Checkbox aria-label="Checkbox" />
<Switch aria-label="Switch" />
<Slider aria-label="Slider" />
<Radio.Root aria-label="Radio group">
	<Radio.Item value="a" aria-label="Radio" />
</Radio.Root>
<Select.Root options={[{ value: 'a', label: 'A' }]} aria-label="Native select" />
<Select.Root>
	<Select.Trigger aria-label="Custom select" />
	<Select.Content>
		<Select.Item value="a">A</Select.Item>
	</Select.Content>
</Select.Root>
<Combobox.Root>
	<Combobox.Input aria-label="Combobox" />
	<Combobox.Content>
		<Combobox.Item value="a">A</Combobox.Item>
	</Combobox.Content>
</Combobox.Root>
<Field>
	{#snippet children(control)}
		<Input aria-label="Field control" {...control} />
	{/snippet}
</Field>
