<script lang="ts">
	import InputFile from '#lib/primitives/form/input-file/InputFile.svelte';

	const sample = [new File(['hello'], 'notes.txt', { type: 'text/plain' })];
</script>

<div style="display: flex; flex-direction: column; gap: var(--form-gap); width: 28rem">
	<InputFile id="drop" label="Dropzone" />
	<InputFile id="drop-file" label="Dropzone with file" files={sample} />
	<InputFile id="compact" label="Compact" variant="compact" accept="image/*" />
	<InputFile id="compact-file" label="Compact with file" variant="compact" files={sample} />
</div>
