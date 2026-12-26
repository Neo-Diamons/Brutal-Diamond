<script lang="ts">
	import Checkbox from '#lib/primitives/form/checkbox/Checkbox.svelte';
</script>

<div style="display: flex; flex-direction: column; gap: 8px">
	<Checkbox label="Unchecked" disabled />
	<Checkbox label="Checked" checked disabled />
	<Checkbox label="Indeterminate" indeterminate disabled />
</div>
