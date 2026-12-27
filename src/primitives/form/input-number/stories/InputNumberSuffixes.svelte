<script lang="ts">
	import InputNumber from '#lib/primitives/form/input-number/InputNumber.svelte';
</script>

<div style="display: flex; flex-direction: column; gap: var(--form-gap); width: 22rem">
	<InputNumber id="suffix-price" label="Price" suffix="€" min={0} step={0.01} placeholder="0.00" />
	<InputNumber id="suffix-weight" label="Weight" suffix="kg" min={0} />
	<InputNumber id="suffix-rate" label="Rate" suffix="%" min={0} max={100} />
</div>
