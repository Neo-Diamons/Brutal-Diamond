<script lang="ts">
	import { List } from '#lib/primitives/list';
</script>

<div style="display: flex; flex-direction: column; gap: var(--gap-lg); width: 24rem">
	<List.Root>
		<List.Item active>Primary, active</List.Item>
		<List.Item>Primary</List.Item>
	</List.Root>
	<List.Root variant="secondary">
		<List.Item active>Secondary, active</List.Item>
		<List.Item>Secondary</List.Item>
	</List.Root>
</div>
