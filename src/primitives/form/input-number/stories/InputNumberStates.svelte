<script lang="ts">
	import InputNumber from '#lib/primitives/form/input-number/InputNumber.svelte';
</script>

<div style="display: flex; flex-direction: column; gap: var(--form-gap); width: 22rem">
	<InputNumber id="state-required" label="Required" suffix="€" required />
	<InputNumber id="state-invalid" label="Invalid" suffix="€" aria-invalid="true" />
	<InputNumber id="state-disabled" label="Disabled" suffix="€" disabled value={40} />
</div>
