<script lang="ts">
	import Textarea from '#lib/primitives/form/textarea/Textarea.svelte';
</script>

<div style="display: flex; flex-direction: column; gap: var(--form-gap); width: 22rem">
	<Textarea label="Default" placeholder="One URL per line" />
	<Textarea aria-label="Without label" placeholder="Without label" />
	<Textarea label="Required" required />
	<Textarea label="Invalid" aria-invalid="true" />
	<Textarea label="Disabled" disabled />
</div>
