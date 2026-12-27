<script lang="ts">
	import Switch from '#lib/primitives/form/switch/Switch.svelte';
</script>

<div style="display: flex; flex-direction: column; gap: var(--form-gap); width: 22rem">
	<Switch label="Off" />
	<Switch label="On" checked />
	<Switch label="Required" required />
	<Switch label="Invalid" aria-invalid="true" />
	<Switch label="Disabled" disabled />
	<Switch label="Disabled and on" checked disabled />
</div>
