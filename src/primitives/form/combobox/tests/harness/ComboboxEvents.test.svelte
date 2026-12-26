<script lang="ts">
	import { Combobox } from '#lib/primitives/form/combobox';

	let {
		value = $bindable(),
		block = false,
		onchange
	}: { value?: string; block?: boolean; onchange?: (value: string) => void } = $props();

	const prevent = (event: Event) => event.preventDefault();
</script>

<Combobox.Root label="Produce" bind:value {onchange}>
	<Combobox.Input
		oninput={block ? prevent : undefined}
		onclick={block ? prevent : undefined}
		onfocus={block ? prevent : undefined}
		onkeydown={block ? prevent : undefined}
	/>
	<Combobox.Content>
		<Combobox.Item value="apple">Apple</Combobox.Item>
		<Combobox.Item value="apricot">Apricot</Combobox.Item>
		<Combobox.Item value="banana">Banana</Combobox.Item>
		<Combobox.Item value="cherry" disabled>Cherry</Combobox.Item>
	</Combobox.Content>
</Combobox.Root>
