<script lang="ts">
	import { Select } from '#lib/primitives/form/select';

	const produce = [
		{
			label: 'Vegetables',
			items: [
				{ value: 'carrot', label: 'Carrot' },
				{ value: 'leek', label: 'Leek' },
				{ value: 'beet', label: 'Beet' }
			]
		},
		{
			label: 'Fruits',
			items: [
				{ value: 'apple', label: 'Apple' },
				{ value: 'pear', label: 'Pear' }
			]
		}
	];
</script>

<div style="width: 20rem">
	<Select.Root label="Produce">
		<Select.Trigger placeholder="Pick one" />
		<Select.Content items={produce} />
	</Select.Root>
</div>
