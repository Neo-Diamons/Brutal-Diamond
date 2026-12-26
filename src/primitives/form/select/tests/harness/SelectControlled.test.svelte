<script lang="ts">
	import { Combobox } from '#lib/primitives/form/combobox';
	import { Select } from '#lib/primitives/form/select';

	let { kind }: { kind: 'native' | 'custom' | 'combobox' | 'multiple' } = $props();

	let chosen = $state('fr');
	let many = $state<string[]>([]);
	let received = $state('');
</script>

{#if kind === 'native'}
	<Select.Root
		label="Country"
		value={chosen}
		options={[
			{ value: 'fr', label: 'France' },
			{ value: 'be', label: 'Belgium' }
		]}
		onchange={(next) => {
			chosen = next;
			received = next.toUpperCase();
		}}
	/>
{:else if kind === 'custom'}
	<Select.Root
		label="Country"
		value={chosen}
		onchange={(next) => {
			chosen = next;
			received = next.toUpperCase();
		}}
	>
		<Select.Trigger />
		<Select.Content>
			<Select.Item value="fr">France</Select.Item>
			<Select.Item value="be">Belgium</Select.Item>
		</Select.Content>
	</Select.Root>
{:else if kind === 'combobox'}
	<Combobox.Root
		label="Country"
		value={chosen}
		onchange={(next) => {
			chosen = next;
			received = next.toUpperCase();
		}}
	>
		<Combobox.Input />
		<Combobox.Content>
			<Combobox.Item value="fr">France</Combobox.Item>
			<Combobox.Item value="be">Belgium</Combobox.Item>
		</Combobox.Content>
	</Combobox.Root>
{:else}
	<Combobox.Root
		label="Country"
		multiple
		value={many}
		onchange={(next) => {
			many = next;
			received = String(next.length);
		}}
	>
		<Combobox.Input />
		<Combobox.Content>
			<Combobox.Item value="fr">France</Combobox.Item>
			<Combobox.Item value="be">Belgium</Combobox.Item>
		</Combobox.Content>
	</Combobox.Root>
{/if}
<p data-testid="received">{received}</p>
<p data-testid="chosen">{kind === 'multiple' ? many.join(',') : chosen}</p>
