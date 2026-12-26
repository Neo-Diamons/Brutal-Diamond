<script lang="ts">
	import { Select } from '#lib/primitives/form/select';

	let {
		value = $bindable([]),
		required = false,
		compact = false,
		onchange
	}: {
		value?: string[];
		required?: boolean;
		compact?: boolean;
		onchange?: (value: string[]) => void;
	} = $props();
</script>

<Select.Root label="Tags" name="tags" multiple bind:value {required} {onchange}>
	<Select.Trigger placeholder="Pick tags" {compact} />
	<Select.Content>
		<Select.Item value="a" label="Alpha">Alpha</Select.Item>
		<Select.Item value="b" label="Beta">Beta</Select.Item>
		<Select.Item value="c" label="Gamma" disabled>Gamma</Select.Item>
	</Select.Content>
</Select.Root>
<p data-testid="value">{value.join(',') || 'none'}</p>
