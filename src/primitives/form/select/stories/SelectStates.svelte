<script lang="ts">
	import { Select } from '#lib/primitives/form/select';
</script>

<div style="display: flex; flex-direction: column; gap: var(--form-gap); width: 22rem">
	<Select.Root label="Required" required>
		<Select.Trigger placeholder="Choose a status" />
		<Select.Content>
			<Select.Item value="todo">To do</Select.Item>
			<Select.Item value="done">Done</Select.Item>
		</Select.Content>
	</Select.Root>
	<Select.Root label="Invalid" required>
		<Select.Trigger placeholder="Choose a status" aria-invalid="true" />
		<Select.Content>
			<Select.Item value="todo">To do</Select.Item>
			<Select.Item value="done">Done</Select.Item>
		</Select.Content>
	</Select.Root>
	<Select.Root label="Disabled" value="done" disabled>
		<Select.Trigger placeholder="Choose a status" />
		<Select.Content>
			<Select.Item value="todo">To do</Select.Item>
			<Select.Item value="done">Done</Select.Item>
		</Select.Content>
	</Select.Root>
</div>
