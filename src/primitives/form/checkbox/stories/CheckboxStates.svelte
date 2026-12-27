<script lang="ts">
	import Checkbox from '#lib/primitives/form/checkbox/Checkbox.svelte';
</script>

<div style="display: flex; flex-direction: column; gap: var(--form-gap); width: 22rem">
	<Checkbox label="Unchecked" />
	<Checkbox label="Checked" checked />
	<Checkbox label="Indeterminate" indeterminate />
	<Checkbox label="Required" required />
	<Checkbox label="Invalid" aria-invalid="true" />
	<Checkbox label="Disabled" disabled />
	<Checkbox label="Disabled and checked" checked disabled />
</div>
