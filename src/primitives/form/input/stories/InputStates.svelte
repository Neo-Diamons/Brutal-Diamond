<script lang="ts">
	import Input from '#lib/primitives/form/input/Input.svelte';
</script>

<div style="display: flex; flex-direction: column; gap: var(--form-gap); width: 22rem">
	<Input id="states-required" label="Required" required />
	<Input id="states-invalid" label="Invalid" aria-invalid="true" />
	<Input id="states-disabled" label="Disabled" disabled value="Locked" />
</div>
