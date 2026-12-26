<script lang="ts">
	import { Select } from '#lib/primitives/form/select';
</script>

<div style="width: 20rem">
	<Select.Root label="Status" required>
		<Select.Trigger aria-invalid="true" placeholder="Choose a status" />
		<Select.Content>
			<Select.Item value="todo">To do</Select.Item>
			<Select.Item value="doing">Doing</Select.Item>
			<Select.Item value="done">Done</Select.Item>
		</Select.Content>
	</Select.Root>
</div>
