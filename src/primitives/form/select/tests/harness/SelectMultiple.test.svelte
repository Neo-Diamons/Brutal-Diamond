<script lang="ts">
	import { Select } from '#lib/primitives/form/select';

	let {
		value = $bindable([]),
		required = false,
		compact = false,
		withAlpha = true,
		onchange
	}: {
		value?: string[];
		required?: boolean;
		compact?: boolean;
		withAlpha?: boolean;
		onchange?: (value: string[]) => void;
	} = $props();
</script>

<Select.Root label="Tags" name="tags" multiple bind:value {required} {onchange}>
	<Select.Trigger placeholder="Pick tags" {compact} />
	<Select.Content>
		{#if withAlpha}
			<Select.Item value="a" label="Alpha">Alpha</Select.Item>
		{/if}
		<Select.Item value="b" label="Beta">Beta</Select.Item>
		<Select.Item value="c" label="Gamma" disabled>Gamma</Select.Item>
	</Select.Content>
</Select.Root>
<p data-testid="value">{value.join(',') || 'none'}</p>
