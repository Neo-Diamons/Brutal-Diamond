<script lang="ts">
	import { Combobox } from '#lib/primitives/form/combobox';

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
	<Combobox.Root label="Produce">
		<Combobox.Input placeholder="Type a name" />
		<Combobox.Content items={produce} />
	</Combobox.Root>
</div>
