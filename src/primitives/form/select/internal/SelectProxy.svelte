<script lang="ts">
	let {
		multiple,
		values,
		value,
		name,
		required,
		disabled
	}: {
		/** Whether several items can be chosen. */
		multiple: boolean;
		/** Chosen values. */
		values: string[];
		/** Chosen value of a single select. */
		value?: string | string[];
		/** Name submitted with a form. */
		name?: string;
		/** Blocks the form while nothing is chosen. */
		required: boolean;
		/** Leaves the value out of the form. */
		disabled: boolean;
	} = $props();
</script>

{#if multiple}
	{#each values as chosen (chosen)}
		<input class="proxy" {name} {disabled} value={chosen} tabindex="-1" aria-hidden="true" />
	{/each}
	{#if required && values.length === 0}
		<input class="proxy" required {disabled} value="" tabindex="-1" aria-hidden="true" />
	{/if}
{:else}
	<input
		class="proxy"
		{name}
		{required}
		{disabled}
		value={value ?? ''}
		tabindex="-1"
		aria-hidden="true"
	/>
{/if}

<style>
	@layer bd.components {
		.proxy {
			position: absolute;
			inset: 0;
			width: 100%;
			height: 100%;
			opacity: 0;
			pointer-events: none;
		}
	}
</style>
