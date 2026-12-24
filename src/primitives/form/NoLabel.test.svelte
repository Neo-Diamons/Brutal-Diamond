<script lang="ts">
	import { Checkbox } from './checkbox';
	import { Combobox } from './combobox';
	import { Field } from './field';
	import { Input } from './input';
	import { InputFile } from './input-file';
	import { InputNumber } from './input-number';
	import { Radio } from './radio';
	import { Select } from './select';
	import { Slider } from './slider';
	import { Switch } from './switch';
	import { Textarea } from './textarea';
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
