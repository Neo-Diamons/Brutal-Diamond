<script lang="ts">
	import { Badge } from '#lib/primitives/badge';
	import { Select } from '#lib/primitives/form/select';
</script>

{#snippet icon()}
	<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" style="display: block">
		<path d="M4 6h16" stroke="currentColor" />
	</svg>
{/snippet}

<Select.Root label="Mixed" value="b">
	<Select.Trigger>
		{#snippet children({ label })}
			{@render icon()} {label}
		{/snippet}
	</Select.Trigger>
	<Select.Content>
		<Select.Group label="First">
			<Select.Item value="a">Plain</Select.Item>
			<Select.Item value="b" label="Badge">
				Badge <Badge>12</Badge>
			</Select.Item>
		</Select.Group>
		<Select.Group label="Second">
			<Select.Item value="c" label="Icon">
				{@render icon()} Icon
			</Select.Item>
			<Select.Item value="d" disabled>Disabled</Select.Item>
		</Select.Group>
		<Select.Item value="e">Ungrouped</Select.Item>
	</Select.Content>
</Select.Root>
