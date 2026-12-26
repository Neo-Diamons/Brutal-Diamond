<script lang="ts">
	import { Select } from '#lib/primitives/form/select';

	let {
		value = $bindable(),
		onchange,
		blockClick = false,
		blockKey = false,
		blockItem = false,
		disabled = false,
		bare = false,
		withButton = false
	}: {
		value?: string;
		onchange?: (value: string) => void;
		blockClick?: boolean;
		blockKey?: boolean;
		blockItem?: boolean;
		disabled?: boolean;
		bare?: boolean;
		withButton?: boolean;
	} = $props();

	const prevent = (event: Event) => event.preventDefault();
</script>

<button type="button">Before</button>
<Select.Root label={bare ? undefined : 'Fruit'} bind:value {onchange} {disabled}>
	<Select.Trigger
		placeholder={bare ? undefined : 'Pick one'}
		aria-label={bare ? 'Bare fruit' : undefined}
		onclick={blockClick ? prevent : undefined}
		onkeydown={blockKey ? prevent : undefined}
	/>
	<Select.Content>
		<Select.Item value="apple" onclick={blockItem ? prevent : undefined}>Apple</Select.Item>
		<Select.Item value="banana">Banana</Select.Item>
		<Select.Item value="cherry">Cherry</Select.Item>
		<Select.Item value="elder" />
		<Select.Item value="date" disabled>Date</Select.Item>
		{#if withButton}
			<Select.Item value="fig" label="Fig"><button type="button">Inner</button></Select.Item>
		{/if}
	</Select.Content>
</Select.Root>
<button type="button">After</button>
