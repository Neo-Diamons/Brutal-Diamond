<script lang="ts">
	import { Combobox } from '#lib/primitives/form/combobox';
</script>

<div style="display: flex; flex-direction: column; gap: var(--form-gap); width: 22rem">
	<Combobox.Root label="Required" required>
		<Combobox.Input placeholder="Type a country" />
		<Combobox.Content>
			<Combobox.Item value="fr">France</Combobox.Item>
			<Combobox.Item value="be">Belgium</Combobox.Item>
		</Combobox.Content>
	</Combobox.Root>
	<Combobox.Root label="Invalid" required>
		<Combobox.Input placeholder="Type a country" aria-invalid="true" />
		<Combobox.Content>
			<Combobox.Item value="fr">France</Combobox.Item>
			<Combobox.Item value="be">Belgium</Combobox.Item>
		</Combobox.Content>
	</Combobox.Root>
	<Combobox.Root label="Disabled" disabled value="fr">
		<Combobox.Input placeholder="Type a country" />
		<Combobox.Content>
			<Combobox.Item value="fr">France</Combobox.Item>
			<Combobox.Item value="be">Belgium</Combobox.Item>
		</Combobox.Content>
	</Combobox.Root>
</div>
