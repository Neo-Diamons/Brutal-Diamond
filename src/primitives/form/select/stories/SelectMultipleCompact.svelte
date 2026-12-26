<script lang="ts">
	import { Select } from '#lib/primitives/form/select';
</script>

<div style="width: 20rem">
	<Select.Root label="Status" multiple value={[]}>
		<Select.Trigger compact placeholder="Pick statuses" />
		<Select.Content>
			<Select.Item value="todo">To do</Select.Item>
			<Select.Item value="doing">Doing</Select.Item>
			<Select.Item value="done">Done</Select.Item>
			<Select.Item value="review">Review</Select.Item>
			<Select.Item value="blocked">Blocked</Select.Item>
			<Select.Item value="later">Later</Select.Item>
			<Select.Item value="dropped">Dropped</Select.Item>
		</Select.Content>
	</Select.Root>
</div>
