<script lang="ts">
	import { Select } from '#lib/primitives/form/select';

	let { value = $bindable() }: { value?: string } = $props();
</script>

<Select.Root label="Fruit" bind:value>
	<Select.Trigger placeholder="Pick one" />
	<Select.Content>
		<Select.Item value="apple">Apple</Select.Item>
		<Select.Item value="apricot">Apricot</Select.Item>
		<Select.Item value="avocado">Avocado</Select.Item>
		<Select.Item value="banana">Banana</Select.Item>
		<Select.Item value="blueberry">Blueberry</Select.Item>
		<Select.Item value="pear">Pear</Select.Item>
	</Select.Content>
</Select.Root>
