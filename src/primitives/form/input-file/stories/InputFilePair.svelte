<script lang="ts">
	import InputFile from '#lib/primitives/form/input-file/InputFile.svelte';

	import type { ComponentProps } from 'svelte';

	let args: ComponentProps<typeof InputFile> = $props();
</script>

<div style="display: grid; gap: var(--form-gap)">
	<InputFile {...args} />
	<InputFile {...args} id="resume-compact" label="Resume compact" variant="compact" />
</div>
