<script lang="ts">
	import { Select } from '#lib/primitives/form/select';
</script>

<div style="width: 20rem">
	<Select.Root label="Produce" value="apple">
		<Select.Trigger />
		<Select.Content>
			<Select.Group label="Vegetables">
				<Select.Item value="carrot">Carrot</Select.Item>
				<Select.Item value="leek">Leek</Select.Item>
				<Select.Item value="beet">Beet</Select.Item>
			</Select.Group>
			<Select.Group label="Fruits">
				<Select.Item value="apple">Apple</Select.Item>
				<Select.Item value="pear">Pear</Select.Item>
			</Select.Group>
		</Select.Content>
	</Select.Root>
</div>
