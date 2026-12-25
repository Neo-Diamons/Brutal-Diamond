<script lang="ts">
	let {
		id,
		text,
		width = $bindable(0)
	}: {
		/** DOM id, referenced by the description of the field. */
		id: string;
		/** Symbol or unit. */
		text: string;
		/** Width taken at the end of the field. Bindable. */
		width?: number;
	} = $props();
</script>

<span {id} class="suffix" bind:offsetWidth={width}>{text}</span>

<style>
	@layer bd.components {
		.suffix {
			position: absolute;
			inset-block: 0;
			inset-inline-end: calc(var(--space-8) + var(--bd-stepper-width, var(--size-none)));
			display: flex;
			align-items: center;
			color: var(--color-muted);
			font: var(--font-field);
			pointer-events: none;
		}
	}
</style>
