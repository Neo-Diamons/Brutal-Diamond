<script lang="ts">
	import { Combobox } from '#lib/primitives/form/combobox';
</script>

<div style="width: 20rem">
	<Combobox.Root label="Country" multiple value={[]}>
		<Combobox.Input compact placeholder="Type a country" />
		<Combobox.Content messages={{ empty: 'No country found' }}>
			<Combobox.Item value="fr">France</Combobox.Item>
			<Combobox.Item value="be">Belgium</Combobox.Item>
			<Combobox.Item value="it">Italy</Combobox.Item>
			<Combobox.Item value="de">Germany</Combobox.Item>
			<Combobox.Item value="es">Spain</Combobox.Item>
			<Combobox.Item value="pt">Portugal</Combobox.Item>
			<Combobox.Item value="nl">Netherlands</Combobox.Item>
			<Combobox.Item value="ch">Switzerland</Combobox.Item>
			<Combobox.Item value="lu">Luxembourg</Combobox.Item>
			<Combobox.Item value="at">Austria</Combobox.Item>
			<Combobox.Item value="ie">Ireland</Combobox.Item>
		</Combobox.Content>
	</Combobox.Root>
</div>
